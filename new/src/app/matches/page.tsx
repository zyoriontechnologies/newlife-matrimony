"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProfileCard } from "@/components/ProfileCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PublicProfile } from "@/lib/types";

interface MatchItem {
  profile: PublicProfile;
  matchedCriteria: string[];
  matchScore: number;
  relevanceLabel: "Strong Match" | "Good Match" | "Relevant";
}

export default function MatchesPage() {
  const router = useRouter();
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/matches", { cache: "no-store" })
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) setMatches(data.matches || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E5DFD2] pb-5">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Curated Compatibility
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#1E5B46] sm:text-4xl">
          Recommended Matches
        </h1>
        <p className="mt-1 text-sm text-[#4A5565]">
          Ranked by matching age preference, region, marital status, religion,
          and community.
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No matches found yet"
            description="Update your partner preferences or check back as new members join."
            action={
              <Link
                href="/my-profile"
                className="rounded-lg bg-[#1E5B46] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Update Preferences
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <div key={m.profile.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <StatusBadge
                  tone={
                    m.relevanceLabel === "Strong Match"
                      ? "emerald"
                      : m.relevanceLabel === "Good Match"
                      ? "gold"
                      : "neutral"
                  }
                >
                  {m.relevanceLabel}
                </StatusBadge>
                <span className="text-[11px] text-[#76808F]">
                  {m.matchedCriteria.slice(0, 2).join(" • ")}
                </span>
              </div>
              <ProfileCard profile={m.profile} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
