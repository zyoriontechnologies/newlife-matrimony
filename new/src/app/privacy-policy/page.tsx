export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-12">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Legal &amp; Privacy
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#1E5B46]">
          Privacy Policy
        </h1>
        <div className="mt-6 space-y-5 border-t border-[#E5DFD2] pt-6 text-sm leading-relaxed text-[#4A5565]">
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              1. Information We Collect
            </h2>
            <p className="mt-1">
              We collect profile information you provide during registration
              (such as name, date of birth, marital status, region, religion,
              community, education, occupation, family details, and contact
              information) solely for matrimonial matchmaking.
            </p>
          </section>
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              2. Contact Access &amp; 30-Day Window
            </h2>
            <p className="mt-1">
              Your Email, Phone, and WhatsApp details remain hidden by default.
              When another member unlocks your contact details, access is
              granted for 30 days and automatically expires afterward.
            </p>
          </section>
          <section>
            <h2 className="font-semibold text-[#1E5B46]">
              3. Identity Documents &amp; Private Photographs
            </h2>
            <p className="mt-1">
              Identity verification documents and unapproved photographs are
              stored in private access-controlled storage and are never exposed
              publicly.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
