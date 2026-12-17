import { ArrowRight, Check, MapPin } from "lucide-react";
import Link from "next/link";
import { MARITAL_STATUSES, PLANS, REGIONS } from "@/lib/constants";

export default function HomePage() {
  const planList = [PLANS.silver, PLANS.gold, PLANS.diamond, PLANS.platinum];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E5DFD2] bg-[#FAF8F4]">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-16">
          <div className="animate-fade-up lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C81E5A] uppercase">
              Direct. Respectful. Transparent.
            </p>

            <h1 className="font-display mt-3 text-4xl leading-[1.08] font-semibold tracking-tight text-[#0E2A47] sm:text-5xl lg:text-[3.4rem]">
              Meaningful connections.{" "}
              <span className="italic text-[#C81E5A]">Without the noise.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5565]">
              Discover verified matrimonial profiles across South and North
              India. Find suitable matches through relevant filters and connect
              directly when you&apos;re ready.
            </p>

            <p className="mt-3 text-sm font-semibold text-[#0E2A47]">
              No likes. No endless swiping. No internal chat.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0E2A47] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E5A]"
              >
                Create Free Profile
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/browse"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#CFC6B4] bg-white px-6 py-2.5 text-sm font-semibold text-[#0E2A47] transition-colors hover:border-[#0E2A47]"
              >
                Browse Profiles
              </Link>
            </div>

            <div className="mt-9 border-t border-[#E5DFD2] pt-5">
              <p className="text-[11px] font-semibold tracking-widest text-[#76808F] uppercase">
                Regions Served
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

          {/* Right: Trust & Eligibility Summary */}
          <div className="animate-fade-up lg:col-span-5">
            <div className="rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#B5944B] uppercase">
                Platform Standards
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#0E2A47]">
                Built for focused introductions
              </h2>

              <dl className="mt-5 divide-y divide-[#E5DFD2] border-t border-[#E5DFD2] text-sm">
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[#4A5565]">Profile Registration</dt>
                  <dd className="font-semibold text-[#2F7D32]">100% Free</dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[#4A5565]">Minimum Marriage Age</dt>
                  <dd className="font-semibold text-[#0E2A47]">
                    21+ Men / 18+ Women
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[#4A5565]">Contact Access</dt>
                  <dd className="font-semibold text-[#0E2A47]">
                    30 Days per Unlock
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-3.5">
                  <dt className="text-[#4A5565]">Direct Contact</dt>
                  <dd className="font-semibold text-[#0E2A47]">
                    Email, Phone &amp; WhatsApp
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Marital Status Section */}
      <section className="border-b border-[#E5DFD2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold text-[#0E2A47]">
              A match for every new beginning.
            </h2>
            <p className="mt-1.5 text-sm text-[#4A5565]">
              We welcome individuals from different backgrounds and marital
              circumstances.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {MARITAL_STATUSES.map((status) => (
              <span
                key={status}
                className="rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] px-4 py-2 text-sm font-semibold text-[#0E2A47]"
              >
                {status}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-[#E5DFD2] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
              How It Works
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#0E2A47]">
              Three steps to direct contact
            </h2>
          </div>

          <div className="mt-8 grid divide-y divide-[#E5DFD2] border-t border-[#E5DFD2] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-6 md:pr-8">
              <span className="font-display text-3xl font-semibold text-[#C81E5A]">
                01
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#0E2A47]">
                Create Your Profile
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5565]">
                Share your basic details, region, religion, community, subcaste,
                education and occupation. Register using your email address or
                phone number.
              </p>
            </div>

            <div className="py-6 md:px-8">
              <span className="font-display text-3xl font-semibold text-[#0E2A47]">
                02
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#0E2A47]">
                Discover Suitable Profiles
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5565]">
                Browse opposite-gender profiles across South and North India.
                Refine your search using region, community, marital status and
                other available preferences.
              </p>
            </div>

            <div className="py-6 md:pl-8">
              <span className="font-display text-3xl font-semibold text-[#2F7D32]">
                03
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#0E2A47]">
                Connect Directly
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5565]">
                Choose a profile and unlock its verified contact details.
                Connect through Email, Phone or WhatsApp without an internal
                messaging system.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
              Contact Access
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#0E2A47]">
              Straightforward. Transparent Pricing.
            </h2>
            <p className="mt-1.5 text-sm text-[#4A5565]">
              Silver Contact Access is ₹20 per profile contact unlock. Each
              unlocked profile&apos;s contact details remain accessible for 30
              days.
            </p>
          </div>
          <Link
            href="/plans"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0E2A47] bg-white px-4 py-2 text-xs font-semibold text-[#0E2A47] transition-colors hover:bg-[#0E2A47] hover:text-white"
          >
            View Pricing
            <ArrowRight className="h-3.5 w-3.5" />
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
                    / {plan.contacts}{" "}
                    {plan.contacts === 1 ? "contact" : "contacts"}
                  </span>
                  <p className="mt-1 text-xs font-medium text-[#2F7D32]">
                    {plan.planValidityMonths
                      ? `${plan.planValidityMonths} Months Credit Validity`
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
                    View Pricing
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
