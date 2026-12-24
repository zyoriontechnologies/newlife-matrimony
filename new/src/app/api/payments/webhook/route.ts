import crypto from "crypto";
import { NextResponse } from "next/server";
import type { PlanCode } from "@/lib/constants";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  recordVerifiedPaymentAndActivate,
} from "@/lib/db";
import { recordAuditLog } from "@/lib/db-extended";
import type { PaymentRecord } from "@/lib/types";

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (expected !== signature) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  const payload = JSON.parse(rawBody);
  const event = payload.event as string;
  const paymentEntity = payload?.payload?.payment?.entity;

  if (!paymentEntity) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const orderId = String(paymentEntity.order_id || "");
  const paymentId = String(paymentEntity.id || "");
  const notes = paymentEntity.notes || {};

  if (event === "payment.captured" && notes.userId && notes.planCode) {
    let alreadyPaid = false;
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const { data } = await sb
        .from("payments")
        .select("id")
        .eq("razorpay_order_id", orderId)
        .eq("status", "paid")
        .limit(1);
      alreadyPaid = Boolean(data && data.length > 0);
    } else {
      const db = ensureLocalDb();
      alreadyPaid = (db.payments as PaymentRecord[]).some(
        (p) => p.razorpay_order_id === orderId && p.status === "paid"
      );
    }

    if (!alreadyPaid) {
      await recordVerifiedPaymentAndActivate({
        userId: String(notes.userId),
        planCode: notes.planCode as PlanCode,
        targetProfileId: notes.targetProfileId || null,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
      });
    }

    await recordAuditLog({
      actorRole: "system",
      action: "webhook_payment_captured",
      entityType: "payment",
      entityId: paymentId,
      metadata: { orderId, alreadyPaid },
    });
  } else if (event === "payment.failed") {
    await recordAuditLog({
      actorRole: "system",
      action: "webhook_payment_failed",
      entityType: "payment",
      entityId: paymentId,
      metadata: {
        orderId,
        reason: paymentEntity.error_description || "Payment failed",
      },
    });
  }

  return NextResponse.json({ ok: true });
}
