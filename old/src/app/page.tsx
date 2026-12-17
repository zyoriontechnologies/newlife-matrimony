import {
  ArrowRight,
  Check,
  Clock,
  Eye,
  HeartHandshake,
  LockOpen,
  MapPin,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { PLANS, REGIONS } from "@/lib/constants";

export default function HomePage() {
  const planList = [PLANS.silver, PLANS.gold, PLANS.diamond, PLANS.platinum];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#E11D64]/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#3B9B3F]/5 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3B9B3F]/30 bg-[#3B9B3F]/10 px-3.5 py-1.5 text-xs font-semibold text-[#2E7D32]">
              <ShieldCheck className="h-4 w-4" />
              100% Free Registration • Direct Contact Only
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#0E2A47] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Meaningful Matches Across{" "}
              <span className="text-[#E11D64]">South &amp; North India</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Welcome to <strong className="text-[#0E2A47]">NewLife Matrimony</strong>.
              No endless swiping, no internal chat clutter, and no fake likes.
              Browse verified opposite-gender profiles filtered by region,
              religion, caste, and marital status—and unlock direct Email,
              Phone &amp; WhatsApp details when you are ready.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E11D64] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#E11D64]/20 transition-all hover:bg-[#BE1250]"
              >
                <UserPlus className="h-4 w-4" />
                Create Free Profile
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#0E2A47] transition-colors hover:border-[#0E2A47] hover:bg-slate-50"
              >
                Member Login
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {REGIONS.map((region) => (
                <span
                  key={region}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  <MapPin className="h-3 w-3 text-[#E11D64]" />
                  {region}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 shadow-xl shadow-slate-900/5">
              <div className="flex flex-col items-center text-center">
                <img
                  src="/logo.jpg"
                  alt="NewLife Matrimony Logo"
                  className="h-40 w-40 rounded-2xl border border-slate-100 bg-white object-contain p-3 shadow-sm"
                />
                <h2 className="mt-5 text-xl font-bold text-[#0E2A47]">
                  Simple, Transparent &amp; Respectful
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Never married, Divorced, and Widowed profiles welcome.
                  Legal age verified (21+ for Groom, 18+ for Bride).
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-200 pt-6 text-left">
                <div className="rounded-xl bg-white p-3.5 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500">
                    Pay Per Profile
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-[#E11D64]">
                    ₹20 / Contact
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500">
                    Contact Access
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-[#3B9B3F]">
                    30 Days Visible
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#0E2A47] sm:text-3xl">
            How NewLife Matrimony Works
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Focused on genuine connections without distractions
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0E2A47]/10 text-[#0E2A47]">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0E2A47]">
              1. Register for Free
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Create your profile with region, religion, caste, subcaste,
              education, occupation, and contact details. Log in anytime with
              your Email ID or Phone Number.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E11D64]/10 text-[#E11D64]">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0E2A47]">
              2. Browse Filtered Matches
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Male members view Female profiles and Female members view Male
              profiles. Filter cleanly by Tamil Nadu, Kerala, Karnataka, AP /
              Telangana, Pondicherry, or North India.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3B9B3F]/10 text-[#3B9B3F]">
              <LockOpen className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0E2A47]">
              3. Unlock Contact for 30 Days
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Unlock Email ID, Phone &amp; WhatsApp using a ₹20 Silver
              pay-per-profile unlock or a Gold/Diamond/Platinum pack. Each
              unlocked contact stays visible for 30 days.
            </p>
          </div>
        </div>
      </section>

      {/* Plans Preview */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#0E2A47] sm:text-3xl">
                Simple Membership Plans
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Every unlocked contact remains visible for 1 month (30 days)
                before hiding again for privacy.
              </p>
            </div>
            <Link
              href="/plans"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E11D64] hover:underline"
            >
              Compare all plans <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {planList.map((plan) => (
              <div
                key={plan.code}
                className={`relative flex flex-col rounded-2xl border p-6 transition-shadow hover:shadow-md ${
                  plan.badge
                    ? "border-[#E11D64] bg-gradient-to-b from-[#E11D64]/[0.03] to-white shadow-sm"
                    : "border-slate-200 bg-white"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-5 rounded-full bg-[#E11D64] px-3 py-0.5 text-xs font-semibold text-white">
                    {plan.badge}
                  </span>
                )}
                <h3 className="text-lg font-bold text-[#0E2A47]">
                  {plan.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#0E2A47]">
                    ₹{plan.priceInr}
                  </span>
                  <span className="text-xs text-slate-500">
                    / {plan.contacts}{" "}
                    {plan.contacts === 1 ? "contact" : "contacts"}
                  </span>
                </div>

                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#3B9B3F]">
                  <Clock className="h-3.5 w-3.5" />
                  {plan.planValidityMonths
                    ? `${plan.planValidityMonths} Months Plan Validity`
                    : "Pay Per Profile"}
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B9B3F]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <Link
                    href="/plans"
                    className={`block w-full rounded-xl py-2.5 text-center text-sm font-semibold transition-colors ${
                      plan.badge
                        ? "bg-[#E11D64] text-white hover:bg-[#BE1250]"
                        : "bg-slate-100 text-[#0E2A47] hover:bg-[#0E2A47] hover:text-white"
                    }`}
                  >
                    Choose {plan.name}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
