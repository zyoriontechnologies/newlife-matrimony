import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about NewLife Matrimony—a direct, respectful matrimonial platform serving South and North India.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-12">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          About NewLife Matrimony
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#1E5B46] sm:text-5xl">
          Direct. Respectful. Transparent.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4A5565]">
          NewLife Matrimony is a focused matrimonial platform built for
          individuals and families across South and North India. We believe
          finding a life partner should be dignified, private, and free from
          the distractions of social-media-style swiping.
        </p>

        <div className="mt-10 grid gap-8 border-t border-[#E5DFD2] pt-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              Our Approach
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4A5565]">
              Every member registers for free with accurate personal,
              community, educational, and career details. Profiles are reviewed
              for quality and eligibility (21+ for men, 18+ for women), and
              members connect directly when both sides are ready.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              Core Commitments
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4A5565]">
              {[
                "Free profile registration with zero hidden fees",
                "Never Married, Divorced, and Widowed members welcome",
                "30-day contact access per unlocked profile",
                "Private identity verification and photo moderation",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E5B46]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-4 border-t border-[#E5DFD2] pt-8">
          <Link
            href="/register"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E5B46] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164434]"
          >
            Create Free Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#E5DFD2] px-6 py-2.5 text-sm font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
          >
            How It Works
          </Link>
        </div>
      </div>
    </div>
  );
}
