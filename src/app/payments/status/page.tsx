"use client";

import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function PaymentStatusContent() {
  const params = useSearchParams();
  const status = params.get("status") || "success";
  const plan = params.get("plan") || "";
  const reason = params.get("reason") || "";

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-8 text-center">
        {status === "success" ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#1E5B46]" />
            <h1 className="font-display mt-4 text-3xl font-semibold text-[#1E5B46]">
              Payment Confirmed
            </h1>
            <p className="mt-2 text-sm text-[#4A5565]">
              Your{" "}
              <span className="font-semibold uppercase text-[#1E5B46]">
                {plan || "Membership"}
              </span>{" "}
              payment has been verified. Your contact credits are now active.
            </p>
          </>
        ) : status === "failed" ? (
          <>
            <AlertCircle className="mx-auto h-12 w-12 text-red-600" />
            <h1 className="font-display mt-4 text-3xl font-semibold text-[#1E5B46]">
              Payment Failed
            </h1>
            <p className="mt-2 text-sm text-[#4A5565]">
              {reason ||
                "The payment could not be completed. No amount was charged."}
            </p>
          </>
        ) : (
          <>
            <Clock className="mx-auto h-12 w-12 text-[#B5944B]" />
            <h1 className="font-display mt-4 text-3xl font-semibold text-[#1E5B46]">
              Payment Pending
            </h1>
            <p className="mt-2 text-sm text-[#4A5565]">
              Your payment is being confirmed. Credits will activate
              automatically once verified.
            </p>
          </>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/plans"
            className="rounded-lg border border-[#E5DFD2] px-5 py-2.5 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
          >
            View Subscriptions
          </Link>
          <Link
            href="/browse"
            className="rounded-lg bg-[#1E5B46] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#164434]"
          >
            Discover Profiles
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16">
          <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
        </div>
      }
    >
      <PaymentStatusContent />
    </Suspense>
  );
}
