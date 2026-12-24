import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import type { PlanCode } from "@/lib/constants";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  getTotalRemainingCredits,
  isSupabaseConfigured,
  recordVerifiedPaymentAndActivate,
} from "@/lib/db";
import { createNotification, recordAuditLog } from "@/lib/db-extended";
import { getMembershipPlanByCode } from "@/lib/plans-service";
import type { PaymentRecord } from "@/lib/types";

async function isPaymentAlreadyPaid(
  orderId: string,
  paymentId?: string
): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("payments")
      .select("id")
      .eq("status", "paid")
      .or(
        paymentId
          ? `razorpay_order_id.eq.${orderId},razorpay_payment_id.eq.${paymentId}`
          : `razorpay_order_id.eq.${orderId}`
      )
      .limit(1);
    return Boolean(data && data.length > 0);
  }
  const db = ensureLocalDb();
  return (db.payments as PaymentRecord[]).some(
    (p) =>
      p.status === "paid" &&
      (p.razorpay_order_id === orderId ||
        (paymentId && p.razorpay_payment_id === paymentId))
  );
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const {
      planCode,
      targetProfileId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      testMode,
    } = (await request.json()) as {
      planCode: PlanCode;
      targetProfileId?: string;
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature?: string;
      testMode?: boolean;
    };

    const plan = await getMembershipPlanByCode(planCode);
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
    }

    // Idempotency check: prevent duplicate payment processing & double credits
    if (await isPaymentAlreadyPaid(razorpay_order_id, razorpay_payment_id)) {
      const remainingCredits = await getTotalRemainingCredits(session.userId);
      return NextResponse.json({
        ok: true,
        idempotent: true,
        remainingCredits,
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!testMode) {
      if (!keySecret) {
        return NextResponse.json(
          { error: "Payment verification secret is not configured." },
          { status: 500 }
        );
      }
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (expected !== razorpay_signature) {
        await recordAuditLog({
          actorRole: "customer",
          actorId: session.userId,
          action: "payment_signature_mismatch",
          entityType: "payment",
          entityId: razorpay_order_id,
        });
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    }

    const result = await recordVerifiedPaymentAndActivate({
      userId: session.userId,
      planCode,
      targetProfileId: targetProfileId || null,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    await Promise.all([
      recordAuditLog({
        actorRole: "customer",
        actorId: session.userId,
        action: "payment_verified",
        entityType: "payment",
        entityId: result.payment.id,
        metadata: { planCode, amountInr: plan.priceInr },
      }),
      createNotification({
        userId: session.userId,
        type: "membership_payment",
        title: `${plan.name} Payment Confirmed`,
        body: `₹${plan.priceInr} payment verified. Your contact access is now active.`,
      }),
    ]);

    const remainingCredits = await getTotalRemainingCredits(session.userId);

    return NextResponse.json({
      ok: true,
      ...result,
      remainingCredits,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
