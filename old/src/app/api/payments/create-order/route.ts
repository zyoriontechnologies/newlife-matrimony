import crypto from "crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSession } from "@/lib/auth";
import { PLANS, type PlanCode } from "@/lib/constants";
import { findProfileById } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { planCode, targetProfileId } = (await request.json()) as {
      planCode: PlanCode;
      targetProfileId?: string;
    };

    const plan = PLANS[planCode];
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
    }

    if (planCode === "silver") {
      if (!targetProfileId) {
        return NextResponse.json(
          { error: "Please select a profile to unlock with the Silver plan." },
          { status: 400 }
        );
      }
      const target = await findProfileById(targetProfileId);
      if (!target) {
        return NextResponse.json(
          { error: "Target profile not found." },
          { status: 404 }
        );
      }
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const amountPaise = plan.priceInr * 100;

    if (keyId && keySecret) {
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const order = await razorpay.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: `nl_${planCode}_${Date.now()}`,
        notes: {
          userId: session.userId,
          planCode,
          targetProfileId: targetProfileId || "",
        },
      });

      return NextResponse.json({
        testMode: false,
        keyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        plan,
      });
    }

    // Local Test Mode fallback when Razorpay keys are not yet configured
    const simulatedOrderId = `order_test_${crypto.randomBytes(6).toString("hex")}`;
    return NextResponse.json({
      testMode: true,
      keyId: "rzp_test_local_demo",
      orderId: simulatedOrderId,
      amount: amountPaise,
      currency: "INR",
      plan,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not initiate payment order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
