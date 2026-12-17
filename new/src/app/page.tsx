import { ArrowRight, Check, MapPin } from "lucide-react";
import Link from "next/link";
import { PLANS, REGIONS } from "@/lib/constants";

export default function HomePage() {
  const planList = [PLANS.silver, PLANS.gold, PLANS.diamond, PLANS.platinum];

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E5DFD2] bg-[#FAF8F4]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-20">
          <div className="animate-fade-up lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C81E5A] uppercase">
              South &amp; North Indian Matrimonial
            </p>

            <h1 className="font-display mt-3 text-4xl leading-[1.08] font-semibold tracking-tight text-[#0E2A47] sm:text-5xl lg:text-[3.5rem]">
              Thoughtful introductions for{" "}
              <span className="italic text-[#C81E5A]">meaningful</span>{" "}
              marriages.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5565]">
              NewLife Matrimony removes the noise of modern matchmaking. No
              likes, no endless swiping, and no internal chat—just verified
              profiles filtered by region, community, and marital status, with
              direct Email, Phone &amp; WhatsApp unlocks.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0E2A47] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E5A]"
              >
                Register Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#CFC6B4] bg-white px-6 py-2.5 text-sm font-semibold text-[#0E2A47] transition-colors hover:border-[#0E2A47]"
              >
                Member Sign In
              </Link>
            </div>

            <div className="mt-10 border-t border-[#E5DFD2] pt-5">
              <p className="text-[11px] font-semibold tracking-widest text-[#76808F] uppercase">
                Regions Covered
              </p>
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                {REGIONS.map((region) => (
                  <span
                    key={region}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141E28]"
                  >
                    <MapPin className="h-3 w-3 text-[#C81E5A]" />
                    {region}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Editorial Brand Panel */}
          <div className="animate-fade-up lg:col-span-5">
            <div className="rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-9">
              <div className="flex flex-col items-center border-b border-[#E5DFD2] pb-6 text-center">
                <img
                  src="/logo.jpg"
                  alt="NewLife Matrimony"
                  className="h-32 w-32 object-contain"
                />
                <p className="font-display mt-3 text-2xl font-semibold text-[#0E2A47]">
                  Direct. Respectful. Transparent.
                </p>
              </div>

              <dl className="divide-y divide-[#E5DFD2] text-sm">
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[#4A5565]">Registration</dt>
                  <dd className="font-semibold text-[#2F7D32]">100% Free</dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[#4A5565]">Legal Age Standard</dt>
                  <dd className="font-semibold text-[#0E2A47]">
                    21+ Groom • 18+ Bride
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[#4A5565]">Pay-Per-Profile (Silver)</dt>
                  <dd className="font-semibold text-[#C81E5A]">
                    ₹20 / Contact
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-3.5">
                  <dt className="text-[#4A5565]">Contact Visibility</dt>
                  <dd className="font-semibold text-[#0E2A47]">
                    30 Days per Unlock
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial 01 / 02 / 03 Process Strip (No repetitive icon boxes) */}
      <section className="border-b border-[#E5DFD2] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
                How It Works
              </p>
              <h2 className="font-display mt-1 text-3xl font-semibold text-[#0E2A47]">
                Three deliberate steps to connect
              </h2>
            </div>
            <p className="text-xs text-[#76808F]">
              Never married, Divorced, and Widowed profiles welcome.
            </p>
          </div>

          <div className="mt-10 grid divide-y divide-[#E5DFD2] border-t border-[#E5DFD2] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-6 md:pr-8">
              <span className="font-display text-3xl font-semibold text-[#C81E5A]">
                01
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#0E2A47]">
                Create a free profile
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5565]">
                Enter your region, religion, caste, subcaste, education, and
                occupation. Sign in anytime using your Email ID or Phone Number.
              </p>
            </div>

            <div className="py-6 md:px-8">
              <span className="font-display text-3xl font-semibold text-[#0E2A47]">
                02
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#0E2A47]">
                Filter opposite-gender matches
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5565]">
                Male members browse Female profiles and Female members browse
                Male profiles—filtered across South &amp; North India without
                distractions.
              </p>
            </div>

            <div className="py-6 md:pl-8">
              <span className="font-display text-3xl font-semibold text-[#2F7D32]">
                03
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#0E2A47]">
                Unlock verified contact details
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5565]">
                Use ₹20 Silver pay-per-profile or a credit pack. Unlocked
                Email, Phone &amp; WhatsApp details stay visible for 30 days.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Structured Membership Comparison */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
              Membership Tiers
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#0E2A47]">
              Transparent pricing via Razorpay
            </h2>
          </div>
          <Link
            href="/plans"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C81E5A] hover:underline"
          >
            View full plan details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-[#E5DFD2] bg-white">
          <div className="grid divide-y divide-[#E5DFD2] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {planList.map((plan) => (
              <div
                key={plan.code}
                className={`flex flex-col p-6 ${
                  plan.badge ? "bg-[#FAF8F4]" : "bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-semibold text-[#0E2A47]">
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span className="rounded bg-[#F5EFD9] px-2 py-0.5 text-[11px] font-semibold text-[#8A6D29]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-[#76808F]">{plan.tagline}</p>

                <div className="mt-5 border-b border-[#E5DFD2] pb-5">
                  <span className="font-display text-4xl font-semibold text-[#0E2A47]">
                    ₹{plan.priceInr}
                  </span>
                  <span className="ml-1.5 text-xs text-[#4A5565]">
                    for {plan.contacts}{" "}
                    {plan.contacts === 1 ? "contact" : "contacts"}
                  </span>
                  <p className="mt-1 text-xs font-medium text-[#2F7D32]">
                    {plan.planValidityMonths
                      ? `${plan.planValidityMonths} Months Plan Validity`
                      : "Pay Per Profile • 30-Day Access"}
                  </p>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-[#4A5565]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2F7D32]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <Link
                    href="/plans"
                    className={`flex min-h-[40px] w-full items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                      plan.badge
                        ? "bg-[#C81E5A] text-white hover:bg-[#A71549]"
                        : "border border-[#E5DFD2] bg-white text-[#0E2A47] hover:border-[#0E2A47]"
                    }`}
                  >
                    Select {plan.name}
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
