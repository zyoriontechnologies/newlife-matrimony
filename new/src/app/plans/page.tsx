"use client";

import { AlertCircle, Check, CheckCircle2, Sparkles } from "lucide-react";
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
          `${PLANS[code].name} Contact Credits added to your account.`
        );
        loadAccount();
        router.refresh();
      },
      onError: (msg) => setError(msg),
    });
  }

  const planList = [PLANS.silver, PLANS.gold, PLANS.diamond, PLANS.platinum];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {TestModal}

      <div className="border-b border-[#E5DFD2] pb-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Secure Online Payments
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#0E2A47] sm:text-4xl">
          Straightforward. Transparent Pricing.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4A5565]">
          Profile registration is free. Choose Silver Contact Access at ₹20 per
          profile contact unlock, or select a Contact Credits pack. Each
          unlocked profile&apos;s contact details remain accessible for{" "}
          <strong className="text-[#0E2A47]">30 days</strong>.
        </p>
      </div>

      {user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5DFD2] bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#2F7D32]" />
            <div>
              <p className="text-sm font-semibold text-[#0E2A47]">
                Available Contact Credits:{" "}
                <span className="text-[#2F7D32]">{credits}</span>
              </p>
              <p className="text-xs text-[#76808F]">
                {subscriptions.length > 0
                  ? `Active: ${subscriptions
                      .map(
                        (s) =>
                          `${s.plan_code.toUpperCase()} (${
                            s.remaining_credits
                          } left)`
                      )
                      .join(" • ")}`
                  : "No active credit packs — purchase a pack below or use Silver Contact Access (₹20 per profile)."}
              </p>
            </div>
          </div>
          <Link
            href="/browse"
            className="rounded-lg bg-[#0E2A47] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C81E5A]"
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
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-[#2F7D32]/30 bg-[#2F7D32]/10 p-3.5 text-xs text-[#2F7D32]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="animate-fade-up mt-8 overflow-hidden rounded-xl border border-[#E5DFD2] bg-white">
        <div className="grid divide-y divide-[#E5DFD2] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {planList.map((plan) => (
            <div
              key={plan.code}
              className={`flex flex-col p-7 ${
                plan.badge ? "bg-[#FAF8F4]" : "bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#0E2A47]">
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
                <span className="font-display text-4xl font-semibold text-[#0E2A47]">
                  ₹{plan.priceInr}
                </span>
                <span className="ml-1.5 text-xs text-[#4A5565]">
                  / {plan.contacts}{" "}
                  {plan.contacts === 1 ? "contact" : "contacts"}
                </span>
                <p className="mt-1.5 text-xs font-medium text-[#2F7D32]">
                  {plan.planValidityMonths
                    ? `Credits valid for ${plan.planValidityMonths} Months`
                    : "Pay Per Profile (₹20)"}
                </p>
              </div>

              <ul className="mt-6 space-y-3 text-xs text-[#4A5565]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2F7D32]" />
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
                      ? "bg-[#C81E5A] text-white hover:bg-[#A71549]"
                      : "bg-[#0E2A47] text-white hover:bg-[#C81E5A]"
                  }`}
                >
                  {plan.code === "silver"
                    ? "Discover Profiles • ₹20 / Unlock"
                    : `Select ${plan.name} • ₹${plan.priceInr}`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
