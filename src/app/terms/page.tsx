import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Eligibility, genuine matrimonial purpose, and membership terms for NewLife Matrimony.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-12">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Legal &amp; Guidelines
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#1E5B46]">
          Terms and Conditions
        </h1>
        <div className="mt-6 space-y-5 border-t border-[#E5DFD2] pt-6 text-sm leading-relaxed text-[#4A5565]">
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              1. Eligibility
            </h2>
            <p className="mt-1">
              Registration is restricted to individuals legally eligible for
              marriage in India: minimum 21 years of age for men and 18 years
              of age for women.
            </p>
          </section>
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              2. Genuine Matrimonial Purpose
            </h2>
            <p className="mt-1">
              Accounts are strictly for genuine matrimonial introductions.
              Misleading profiles, harassment, or commercial solicitation will
              result in suspension.
            </p>
          </section>
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              3. Membership &amp; Contact Unlocks
            </h2>
            <p className="mt-1">
              Profile registration is free. Silver Contact Access (₹20 per
              unlock) and Credit Packs grant 30-day contact visibility per
              unlocked profile. Payments are non-refundable once contact
              details have been unlocked.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
