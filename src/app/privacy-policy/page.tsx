import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "NewLife Matrimony Privacy Policy: purpose-specific data collection, consent, 30-day contact access, and data controls.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-12">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Privacy &amp; Data Protection
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#1E5B46]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-[#76808F]">
          Policy Version: 2026-dpdp-v1 • Aligned with the Digital Personal Data
          Protection Act, 2023 principles (subject to formal legal review).
        </p>

        <div className="mt-6 space-y-5 border-t border-[#E5DFD2] pt-6 text-sm leading-relaxed text-[#4A5565]">
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              1. Purpose-Specific Data Collection
            </h2>
            <p className="mt-1">
              We collect only the personal and matrimonial details you provide
              during registration (name, date of birth, gender, marital status,
              region, community, education, occupation, family details, and
              contact details) strictly for matrimonial matchmaking.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              2. Consent &amp; Withdrawal
            </h2>
            <p className="mt-1">
              Processing is based on your explicit consent provided at
              registration. You may update your profile, export a copy of your
              data, or withdraw consent and deactivate/delete your account at
              any time from your profile settings.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              3. Contact Access &amp; 30-Day Window
            </h2>
            <p className="mt-1">
              Your Email, Phone, and WhatsApp details remain hidden by default.
              When another member unlocks your contact details, access is
              granted for 30 days and expires automatically afterward.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              4. Private Storage &amp; Data Retention
            </h2>
            <p className="mt-1">
              Identity verification documents and unapproved photographs are
              stored in private access-controlled storage and are never exposed
              publicly. Financial transaction and audit records are retained as
              required under applicable Indian tax and accounting laws even
              after account deletion.
            </p>
          </section>

          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              5. Grievance &amp; Data Access Requests
            </h2>
            <p className="mt-1">
              For data correction, deletion, or privacy grievances, contact our
              Grievance Officer at{" "}
              <span className="font-medium text-[#1E5B46]">
                support@newlifematrimony.in
              </span>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
