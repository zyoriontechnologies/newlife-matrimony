"use client";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useRazorpayCheckout } from "@/components/RazorpayCheckoutModal";
import { PLANS, type PlanCode } from "@/lib/constants";
import type { SubscriptionRecord } from "@/lib/types";

export default function PlansPage() {
  const router = useRouter();
  const { startCheckout, busy, TestModal } = useRazorpayCheckout();
  const [user, setUser] = useState<{ id: string; full_name: string } | null>(
    null
  );
  const [credits, setCredits] = useState(0);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAccount = useCallback(async () => {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    const data = await res.json();
    setUser(data.user || null);
    setCredits(data.remainingCredits || 0);
    setSubscriptions(data.subscriptions || []);
  }, []);

  useEffect(() => {
    loadAccount();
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
        setSuccess(
          `${PLANS[code].name} Plan activated! Your contact credits are ready to use.`
        );
        loadAccount();
        router.refresh();
      },
      onError: (msg) => setError(msg),
    });
  }

  const planList = [PLANS.silver, PLANS.gold, PLANS.diamond, PLANS.platinum];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {TestModal}

      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D64]/10 px-3.5 py-1 text-xs font-semibold text-[#E11D64]">
          <CreditCard className="h-3.5 w-3.5" />
          Razorpay Secured Checkout
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-[#0E2A47] sm:text-4xl">
          Membership Plans
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
          Registration is always free. Choose a plan only when you want to view
          verified Email, Phone &amp; WhatsApp details. Every unlocked contact
          stays visible for <strong>30 days</strong>.
        </p>
      </div>

      {user && (
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B9B3F] text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0E2A47]">
                  Available Contact Credits: {credits}
                </p>
                <p className="text-xs text-slate-600">
                  {subscriptions.length > 0
                    ? `Active plans: ${subscriptions
                        .map(
                          (s) =>
                            `${s.plan_code.toUpperCase()} (${
                              s.remaining_credits
                            } left)`
                        )
                        .join(", ")}`
                    : "No active credit packs yet — buy a pack or pay ₹20 per profile."}
                </p>
              </div>
            </div>
            <Link
              href="/browse"
              className="rounded-xl bg-[#0E2A47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D64]"
            >
              Browse Profiles
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="mx-auto mt-6 flex max-w-3xl items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mx-auto mt-6 flex max-w-3xl items-start gap-2 rounded-xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/10 p-3.5 text-sm text-[#2E7D32]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {planList.map((plan) => (
          <div
            key={plan.code}
            className={`relative flex flex-col rounded-3xl border bg-white p-7 shadow-sm transition-all hover:shadow-md ${
              plan.badge
                ? "border-[#E11D64] ring-1 ring-[#E11D64]/20"
                : "border-slate-200"
            }`}
          >
            {plan.badge && (
              <span className="absolute -top-3 right-6 rounded-full bg-[#E11D64] px-3 py-0.5 text-xs font-semibold text-white">
                {plan.badge}
              </span>
            )}

            <h2 className="text-xl font-bold text-[#0E2A47]">{plan.name}</h2>
            <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>

            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-[#0E2A47]">
                ₹{plan.priceInr}
              </span>
              <span className="text-xs font-medium text-slate-500">
                / {plan.contacts}{" "}
                {plan.contacts === 1 ? "contact" : "contacts"}
              </span>
            </div>

            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B9B3F]">
              <Clock className="h-3.5 w-3.5" />
              {plan.planValidityMonths
                ? `Valid for ${plan.planValidityMonths} Months`
                : "Pay Per Profile (₹20)"}
            </div>

            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B9B3F]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleBuyPlan(plan.code)}
                className={`w-full rounded-xl py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${
                  plan.badge
                    ? "bg-[#E11D64] text-white hover:bg-[#BE1250]"
                    : "bg-[#0E2A47] text-white hover:bg-[#E11D64]"
                }`}
              >
                {plan.code === "silver"
                  ? "Browse & Unlock (₹20)"
                  : `Buy ${plan.name} • ₹${plan.priceInr}`}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
