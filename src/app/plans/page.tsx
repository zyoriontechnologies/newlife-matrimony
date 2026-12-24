"use client";

import { AlertCircle, Check, CheckCircle2, Clock, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useRazorpayCheckout } from "@/components/RazorpayCheckoutModal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PlanCode } from "@/lib/constants";
import type { DynamicPlan } from "@/lib/plans-service";
import type { PaymentRecord, SubscriptionRecord } from "@/lib/types";

export default function PlansPage() {
  const router = useRouter();
  const { startCheckout, busy, TestModal } = useRazorpayCheckout();
  const [plans, setPlans] = useState<DynamicPlan[]>([]);
  const [user, setUser] = useState<{ id: string; full_name: string } | null>(
    null
  );
  const [credits, setCredits] = useState(0);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAccount = useCallback(async () => {
    setLoading(true);
    const [plansRes, meRes] = await Promise.all([
      fetch("/api/plans", { cache: "no-store" }),
      fetch("/api/auth/me", { cache: "no-store" }),
    ]);
    const plansData = await plansRes.json();
    const meData = await meRes.json();

    setPlans(plansData.plans || []);
    setUser(meData.user || null);
    setCredits(meData.remainingCredits || 0);

    if (meData.user) {
      const histRes = await fetch("/api/payments/history", {
        cache: "no-store",
      });
      if (histRes.ok) {
        const hist = await histRes.json();
        setSubscriptions(hist.subscriptions || []);
        setPayments(hist.payments || []);
      }
    }
    setLoading(false);
    setNowMs(Date.now());
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadAccount);
  }, [loadAccount]);

  function handleBuyPlan(code: PlanCode) {
    setError("");
    setSuccess("");
    if (!user) {
      router.push("/login");
      return;
    }
    if (code === "silver") {
      router.push("/browse");
      return;
    }
    startCheckout({
      planCode: code,
      onSuccess: () => {
        router.push(`/payments/status?status=success&plan=${code}`);
      },
      onError: (msg) => {
        setError(msg);
      },
    });
  }

  async function handleCancelSubscription(id: string) {
    const res = await fetch(`/api/subscriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    if (res.ok) {
      setSuccess("Subscription cancelled.");
      loadAccount();
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {TestModal}

      <div className="border-b border-[#E5DFD2] pb-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Secure Online Payments
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1E5B46] sm:text-4xl">
          Straightforward. Transparent Pricing.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4A5565]">
          Profile registration is free. Choose Silver Contact Access or a
          Contact Credits pack. Each unlocked profile&apos;s contact details
          remain accessible for <strong className="text-[#1E5B46]">30 days</strong>.
        </p>
      </div>

      {user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5DFD2] bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#1E5B46]" />
            <div>
              <p className="text-sm font-semibold text-[#1E5B46]">
                Available Contact Credits: {credits}
              </p>
              <p className="text-xs text-[#76808F]">
                Active subscriptions:{" "}
                {subscriptions.filter((s) => s.status === "active").length}
              </p>
            </div>
          </div>
          <Link
            href="/browse"
            className="rounded-lg bg-[#1E5B46] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#164434]"
          >
            Discover Profiles
          </Link>
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-[#1E5B46]/25 bg-[#1E5B46]/5 p-3.5 text-xs text-[#1E5B46]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Dynamic Plans Comparison */}
      <div className="animate-fade-up mt-8 overflow-hidden rounded-xl border border-[#E5DFD2] bg-white">
        <div className="grid divide-y divide-[#E5DFD2] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {plans.map((plan) => (
            <div
              key={plan.code}
              className={`flex flex-col p-7 ${
                plan.badge ? "bg-[#FAF8F4]" : "bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
                  {plan.name}
                </h2>
                {plan.badge && (
                  <span className="rounded bg-[#F5EFD9] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6D29]">
                    {plan.badge}
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-[#76808F]">{plan.tagline}</p>

              <div className="mt-6 border-b border-[#E5DFD2] pb-6">
                <span className="font-display text-4xl font-semibold text-[#1E5B46]">
                  ₹{plan.priceInr}
                </span>
                <span className="ml-1.5 text-xs text-[#4A5565]">
                  / {plan.contacts}{" "}
                  {plan.contacts === 1 ? "contact" : "contacts"}
                </span>
                <p className="mt-1.5 text-xs font-medium text-[#1E5B46]">
                  {plan.planValidityMonths
                    ? `Credits valid for ${plan.planValidityMonths} Months`
                    : `Pay Per Profile (₹${plan.priceInr})`}
                </p>
              </div>

              <ul className="mt-6 space-y-3 text-xs text-[#4A5565]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E5B46]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleBuyPlan(plan.code)}
                  className={`min-h-[42px] w-full rounded-lg py-2.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                    plan.badge
                      ? "bg-[#B5944B] text-white hover:bg-[#967736]"
                      : "bg-[#1E5B46] text-white hover:bg-[#164434]"
                  }`}
                >
                  {plan.code === "silver"
                    ? `Discover Profiles • ₹${plan.priceInr} / Unlock`
                    : `Select ${plan.name} • ₹${plan.priceInr}`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subscription Dashboard & Payment History */}
      {user && (
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              Subscription History
            </h2>
            {subscriptions.length === 0 ? (
              <p className="mt-3 text-xs text-[#76808F]">
                No subscriptions purchased yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#E5DFD2]">
                {subscriptions.map((sub) => {
                  const expiresAt = new Date(sub.expires_at);
                  const daysLeft = nowMs
                    ? Math.ceil(
                        (expiresAt.getTime() - nowMs) / (1000 * 60 * 60 * 24)
                      )
                    : 999;
                  return (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#1E5B46] uppercase">
                          {sub.plan_code} Pack • ₹{sub.amount_inr}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[#76808F]">
                          <Clock className="h-3 w-3" />
                          {sub.remaining_credits}/{sub.total_credits} credits •
                          Expires {expiresAt.toLocaleDateString("en-IN")}
                        </p>
                        {sub.status === "active" && daysLeft <= 7 && (
                          <p className="mt-0.5 font-semibold text-[#B5944B]">
                            Renewal reminder: expires in {daysLeft} day(s)
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          tone={
                            sub.status === "active"
                              ? "emerald"
                              : sub.status === "exhausted"
                              ? "gold"
                              : "neutral"
                          }
                        >
                          {sub.status}
                        </StatusBadge>
                        {sub.status === "active" && (
                          <button
                            type="button"
                            onClick={() => handleCancelSubscription(sub.id)}
                            className="rounded border border-[#E5DFD2] px-2 py-1 text-[11px] text-[#4A5565] hover:border-red-300 hover:text-red-700"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              Payment History
            </h2>
            {payments.length === 0 ? (
              <p className="mt-3 text-xs text-[#76808F]">
                No payments recorded yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#E5DFD2]">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex items-center justify-between gap-3 py-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1E5B46] uppercase">
                        {pay.plan_code} • ₹{pay.amount_inr}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#76808F]">
                        {pay.razorpay_order_id} •{" "}
                        {new Date(pay.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        pay.status === "paid"
                          ? "emerald"
                          : pay.status === "failed"
                          ? "danger"
                          : "gold"
                      }
                    >
                      {pay.status}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
