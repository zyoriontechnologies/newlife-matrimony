import crypto from "crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSession } from "@/lib/auth";
import type { PlanCode } from "@/lib/constants";
import { findProfileById } from "@/lib/db";
import { getMembershipPlanByCode } from "@/lib/plans-service";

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

    const plan = await getMembershipPlanByCode(planCode);
    if (!plan || !plan.isActive) {
      return NextResponse.json(
        { error: "Selected plan is unavailable." },
        { status: 400 }
      );
    }

    if (planCode === "silver") {
      if (!targetProfileId) {
        return NextResponse.json(
          { error: "Target profile is required for Silver Contact Access." },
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
