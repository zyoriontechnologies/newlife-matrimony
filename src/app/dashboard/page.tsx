"use client";

import { ArrowRight, Bookmark, Heart, MessageSquare, ShieldCheck, Sparkles } from "lucide-react";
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
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="h-52 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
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
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E5DFD2] pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#1E5B46] sm:text-3xl">
            Welcome, {data.user.full_name}
          </h1>
          <p className="text-xs text-[#4A5565]">
            Profile Completion: <strong className="text-[#1E5B46]">{completionPct}%</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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

      {/* 2x2 Grid on Mobile/Tablet, 4-Column on Desktop */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          href="/plans"
          className="rounded-xl border border-[#E5DFD2] bg-white p-4 transition-colors hover:border-[#1E5B46]"
        >
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#1E5B46]" />
            Credits
          </p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#1E5B46] sm:text-3xl">
            {data.remainingCredits}
          </p>
          <span className="text-[11px] font-medium text-[#B5944B]">
            Manage Plans
          </span>
        </Link>

        <Link
          href="/interests"
          className="rounded-xl border border-[#E5DFD2] bg-white p-4 transition-colors hover:border-[#1E5B46]"
        >
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
            <Heart className="h-3.5 w-3.5 text-[#B5944B]" />
            Interests
          </p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#1E5B46] sm:text-3xl">
            {data.interestsReceived} / {data.interestsSent}
          </p>
          <span className="text-[11px] text-[#4A5565]">
            Received / Sent
          </span>
        </Link>

        <Link
          href="/shortlists"
          className="rounded-xl border border-[#E5DFD2] bg-white p-4 transition-colors hover:border-[#1E5B46]"
        >
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
            <Bookmark className="h-3.5 w-3.5 text-[#1E5B46]" />
            Shortlisted
          </p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#1E5B46] sm:text-3xl">
            {data.shortlistsCount}
          </p>
          <span className="text-[11px] text-[#4A5565]">
            Saved Profiles
          </span>
        </Link>

        <Link
          href="/messages"
          className="rounded-xl border border-[#E5DFD2] bg-white p-4 transition-colors hover:border-[#1E5B46]"
        >
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
            <MessageSquare className="h-3.5 w-3.5 text-[#1E5B46]" />
            Messages
          </p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#1E5B46] sm:text-3xl">
            {data.conversationsCount}
          </p>
          <span className="text-[11px] text-[#4A5565]">
            Active Threads
          </span>
        </Link>
      </div>

      {/* Matching Profiles */}
      <section className="mt-6">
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

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.matches.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>
      </section>
    </div>
  );
}
