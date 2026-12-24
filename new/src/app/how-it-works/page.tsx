import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Create your free profile, discover opposite-gender matches across South and North India, and connect directly.",
};

const STEPS = [
  {
    num: "01",
    title: "Create Your Profile",
    desc: "Register for free with your personal details, region, religion, community, subcaste, education, employment, family background, and partner preferences.",
  },
  {
    num: "02",
    title: "Discover & Shortlist Matches",
    desc: "Browse opposite-gender profiles across Tamil Nadu, Kerala, Karnataka, Andhra Pradesh / Telangana, Pondicherry, and North India. Shortlist promising profiles or express interest.",
  },
  {
    num: "03",
    title: "Connect & Unlock Direct Contact",
    desc: "Message members directly or unlock verified Email, Phone, and WhatsApp details for 30 days using Silver Contact Access (₹20 per profile) or a Contact Credits pack.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-12">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          How It Works
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#1E5B46] sm:text-5xl">
          Simple, respectful introductions.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5565]">
          Designed for families and individuals who value clarity, privacy, and
          purposeful communication.
        </p>

        <div className="mt-10 divide-y divide-[#E5DFD2] border-t border-[#E5DFD2]">
          {STEPS.map((s) => (
            <div
              key={s.num}
              className="grid gap-4 py-7 sm:grid-cols-12 sm:items-start"
            >
              <div className="sm:col-span-2">
                <span className="font-display text-4xl font-semibold text-[#B5944B]">
                  {s.num}
                </span>
              </div>
              <div className="sm:col-span-10">
                <h2 className="text-lg font-semibold text-[#1E5B46]">
                  {s.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A5565]">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-4 border-t border-[#E5DFD2] pt-8">
          <Link
            href="/register"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E5B46] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164434]"
          >
            Create Free Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/plans"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#E5DFD2] px-6 py-2.5 text-sm font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
          >
            View Pricing
          </Link>
        </div>
      </div>
    </div>
  );
}
