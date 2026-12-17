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
        theme: { color: "#E11D64" },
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#0E2A47] px-6 py-4 text-white">
          <div>
            <p className="text-xs font-medium tracking-wider text-rose-300 uppercase">
              Razorpay Test Mode
            </p>
            <h3 className="text-lg font-bold">NewLife Matrimony</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[#0E2A47]">
                {order.plan.name} Plan
              </p>
              <p className="text-xs text-slate-500">{order.plan.tagline}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-[#E11D64]">
                ₹{order.plan.priceInr}
              </p>
              <p className="text-[11px] text-slate-400">INR</p>
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Select Test Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMethod("upi")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                  method === "upi"
                    ? "border-[#E11D64] bg-[#E11D64]/5 text-[#E11D64]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Smartphone className="h-4 w-4" />
                UPI (Test)
              </button>
              <button
                type="button"
                onClick={() => setMethod("card")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                  method === "card"
                    ? "border-[#E11D64] bg-[#E11D64]/5 text-[#E11D64]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <CreditCard className="h-4 w-4" />
                Card (Test)
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Running in local Razorpay Test Simulator. Add{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_RAZORPAY_KEY_ID
            </code>{" "}
            &{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_SECRET</code>{" "}
            in <code className="font-mono">.env.local</code> to launch live
            Razorpay Test Checkout.
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmTestPayment}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B9B3F] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2E7D32] disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting
              ? "Verifying Payment..."
              : `Simulate Success • Pay ₹${order.plan.priceInr}`}
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Secured by Razorpay</span>
            <ShieldCheck className="ml-1 h-3.5 w-3.5 text-[#3B9B3F]" />
          </div>
        </div>
      </div>
    </div>
  );
}
