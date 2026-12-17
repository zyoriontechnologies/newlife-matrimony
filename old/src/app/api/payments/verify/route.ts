import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { PLANS, type PlanCode } from "@/lib/constants";
import {
  getTotalRemainingCredits,
  recordVerifiedPaymentAndActivate,
} from "@/lib/db";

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

    if (!PLANS[planCode]) {
      return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!testMode) {
      if (!keySecret) {
        return NextResponse.json(
          { error: "Razorpay secret is not configured." },
          { status: 500 }
        );
      }
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (expected !== razorpay_signature) {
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
