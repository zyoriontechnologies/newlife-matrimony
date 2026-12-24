"use client";

import { ArrowRight, Bookmark, Heart, MessageSquare, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProfileCard } from "@/components/ProfileCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PublicProfile } from "@/lib/types";

interface DashboardState {
  user: {
    id: string;
    full_name: string;
    gender: string;
    region: string;
    education: string;
    occupation: string;
    description: string;
    approval_status?: string;
    id_verified?: boolean;
  };
  remainingCredits: number;
  interestsReceived: number;
  interestsSent: number;
  shortlistsCount: number;
  conversationsCount: number;
  matches: PublicProfile[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const me = await meRes.json();
      if (!me.user) {
        router.push("/login");
        return;
      }

      const [profRes, intRes, shortRes, msgRes] = await Promise.all([
        fetch("/api/profiles", { cache: "no-store" }),
        fetch("/api/interests", { cache: "no-store" }),
        fetch("/api/shortlists", { cache: "no-store" }),
        fetch("/api/messages", { cache: "no-store" }),
      ]);

      const [profData, intData, shortData, msgData] = await Promise.all([
        profRes.ok ? profRes.json() : { profiles: [] },
        intRes.ok ? intRes.json() : { interests: [] },
        shortRes.ok ? shortRes.json() : { shortlists: [] },
        msgRes.ok ? msgRes.json() : { conversations: [] },
      ]);

      if (!active) return;

      const interests = intData.interests || [];
      setData({
        user: me.user,
        remainingCredits: me.remainingCredits || 0,
        interestsReceived: interests.filter(
          (i: { receiver_id: string }) => i.receiver_id === me.user.id
        ).length,
        interestsSent: interests.filter(
          (i: { sender_id: string }) => i.sender_id === me.user.id
        ).length,
        shortlistsCount: (shortData.shortlists || []).length,
        conversationsCount: (msgData.conversations || []).length,
        matches: (profData.profiles || []).slice(0, 3),
      });
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  const completedFields = [
    data.user.full_name,
    data.user.region,
    data.user.education,
    data.user.occupation,
    data.user.description,
  ].filter(Boolean).length;
  const completionPct = Math.round((completedFields / 5) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD2] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
            Member Dashboard
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#1E5B46] sm:text-4xl">
            Welcome, {data.user.full_name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge
            tone={
              data.user.approval_status === "approved" ? "emerald" : "gold"
            }
          >
            Profile: {data.user.approval_status || "Pending Review"}
          </StatusBadge>
          <StatusBadge tone={data.user.id_verified ? "emerald" : "neutral"}>
            <ShieldCheck className="h-3 w-3" />
            {data.user.id_verified ? "ID Verified" : "ID Unverified"}
          </StatusBadge>
        </div>
      </div>

      {/* Overview Strip */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[#E5DFD2] bg-white">
        <div className="grid divide-y divide-[#E5DFD2] sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          <div className="p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              Profile Completion
            </p>
            <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
              {completionPct}%
            </p>
            <Link
              href="/my-profile"
              className="mt-1 inline-block text-xs font-medium text-[#B5944B] hover:underline"
            >
              Update Profile
            </Link>
          </div>

          <div className="p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              Contact Credits
            </p>
            <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
              {data.remainingCredits}
            </p>
            <Link
              href="/plans"
              className="mt-1 inline-block text-xs font-medium text-[#B5944B] hover:underline"
            >
              Manage Plans
            </Link>
          </div>

          <Link
            href="/interests"
            className="p-5 transition-colors hover:bg-[#FAF8F4]"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              <Heart className="h-3.5 w-3.5 text-[#B5944B]" />
              Interests
            </p>
            <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
              {data.interestsReceived} / {data.interestsSent}
            </p>
            <span className="mt-1 inline-block text-xs text-[#4A5565]">
              Received / Sent
            </span>
          </Link>

          <Link
            href="/shortlists"
            className="p-5 transition-colors hover:bg-[#FAF8F4]"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              <Bookmark className="h-3.5 w-3.5 text-[#1E5B46]" />
              Shortlisted
            </p>
            <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
              {data.shortlistsCount}
            </p>
            <span className="mt-1 inline-block text-xs text-[#4A5565]">
              Saved Profiles
            </span>
          </Link>

          <Link
            href="/messages"
            className="p-5 transition-colors hover:bg-[#FAF8F4]"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              <MessageSquare className="h-3.5 w-3.5 text-[#1E5B46]" />
              Conversations
            </p>
            <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
              {data.conversationsCount}
            </p>
            <span className="mt-1 inline-block text-xs text-[#4A5565]">
              Active Threads
            </span>
          </Link>
        </div>
      </div>

      {/* Matching Profiles */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
            Relevant Matches
          </h2>
          <Link
            href="/browse"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E5B46] hover:underline"
          >
            Discover All Profiles
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.matches.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>
      </section>
    </div>
  );
}
