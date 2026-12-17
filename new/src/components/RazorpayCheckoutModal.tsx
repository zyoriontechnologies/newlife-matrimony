"use client";

import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { useState } from "react";
import type { PlanCode, PlanDefinition } from "@/lib/constants";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export interface OrderResponse {
  testMode: boolean;
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  plan: PlanDefinition;
}

interface RazorpayCheckoutProps {
  planCode: PlanCode;
  targetProfileId?: string;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

export function useRazorpayCheckout() {
  const [testModalOrder, setTestModalOrder] = useState<{
    order: OrderResponse;
    targetProfileId?: string;
    onSuccess: () => void;
    onError: (msg: string) => void;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadRazorpayScript(): Promise<boolean> {
    if (window.Razorpay) return true;
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function startCheckout({
    planCode,
    targetProfileId,
    onSuccess,
    onError,
  }: RazorpayCheckoutProps) {
    setBusy(true);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode, targetProfileId }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || "Could not create payment order.");
        setBusy(false);
        return;
      }

      const order = data as OrderResponse;

      if (order.testMode) {
        setBusy(false);
        setTestModalOrder({ order, targetProfileId, onSuccess, onError });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        onError("Failed to load Razorpay Checkout SDK.");
        setBusy(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "NewLife Matrimony",
        description: `${order.plan.name} Plan — ₹${order.plan.priceInr}`,
        order_id: order.orderId,
        theme: { color: "#0E2A47" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              planCode,
              targetProfileId,
              ...response,
              testMode: false,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            onError(verifyData.error || "Payment verification failed.");
          } else {
            onSuccess();
          }
        },
      });
      rzp.open();
      setBusy(false);
    } catch {
      onError("Payment initialization error.");
      setBusy(false);
    }
  }

  return {
    startCheckout,
    busy,
    TestModal: testModalOrder ? (
      <TestRazorpayModal
        order={testModalOrder.order}
        targetProfileId={testModalOrder.targetProfileId}
        onClose={() => setTestModalOrder(null)}
        onSuccess={() => {
          const cb = testModalOrder.onSuccess;
          setTestModalOrder(null);
          cb();
        }}
        onError={(msg) => {
          const cb = testModalOrder.onError;
          setTestModalOrder(null);
          cb(msg);
        }}
      />
    ) : null,
  };
}

function TestRazorpayModal({
  order,
  targetProfileId,
  onClose,
  onSuccess,
  onError,
}: {
  order: OrderResponse;
  targetProfileId?: string;
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const [method, setMethod] = useState<"upi" | "card">("upi");
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirmTestPayment() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode: order.plan.code,
          targetProfileId,
          razorpay_order_id: order.orderId,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          testMode: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || "Test payment failed.");
      } else {
        onSuccess();
      }
    } catch {
      onError("Test payment verification failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091D33]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-fade-up w-full max-w-md overflow-hidden rounded-xl border border-[#E5DFD2] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5DFD2] bg-[#0E2A47] px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-medium tracking-widest text-[#E7CD78] uppercase">
              Razorpay Test Mode
            </p>
            <h3 className="font-display text-xl font-semibold">
              NewLife Matrimony
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between border-b border-[#E5DFD2] pb-4">
            <div>
              <p className="text-sm font-semibold text-[#0E2A47]">
                {order.plan.name} Plan
              </p>
              <p className="text-xs text-[#76808F]">{order.plan.tagline}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-bold text-[#C81E5A]">
                ₹{order.plan.priceInr}
              </p>
              <p className="text-[11px] text-[#76808F]">INR</p>
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold tracking-wider text-[#76808F] uppercase">
              Test Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMethod("upi")}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${
                  method === "upi"
                    ? "border-[#0E2A47] bg-[#FAF8F4] text-[#0E2A47]"
                    : "border-[#E5DFD2] text-[#4A5565] hover:bg-[#FAF8F4]"
                }`}
              >
                <Smartphone className="h-4 w-4" />
                UPI (Test)
              </button>
              <button
                type="button"
                onClick={() => setMethod("card")}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${
                  method === "card"
                    ? "border-[#0E2A47] bg-[#FAF8F4] text-[#0E2A47]"
                    : "border-[#E5DFD2] text-[#4A5565] hover:bg-[#FAF8F4]"
                }`}
              >
                <CreditCard className="h-4 w-4" />
                Card (Test)
              </button>
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] p-3 text-xs leading-relaxed text-[#4A5565]">
            Running in local Razorpay Test Simulator. Configure{" "}
            <code className="font-mono text-[#0E2A47]">
              NEXT_PUBLIC_RAZORPAY_KEY_ID
            </code>{" "}
            &amp;{" "}
            <code className="font-mono text-[#0E2A47]">RAZORPAY_KEY_SECRET</code>{" "}
            in <code className="font-mono">.env.local</code> for live Razorpay
            Test Checkout.
          </p>

          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmTestPayment}
            className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2F7D32] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#256628] disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting
              ? "Verifying Payment..."
              : `Confirm Test Payment • ₹${order.plan.priceInr}`}
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#76808F]">
            <Lock className="h-3.5 w-3.5" />
            <span>Secured by Razorpay</span>
            <ShieldCheck className="ml-1 h-3.5 w-3.5 text-[#2F7D32]" />
          </div>
        </div>
      </div>
    </div>
  );
}
