"use client";

import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  LockOpen,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useRazorpayCheckout } from "@/components/RazorpayCheckoutModal";
import type { PublicProfile } from "@/lib/types";

export default function ProfileDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { startCheckout, busy, TestModal } = useRazorpayCheckout();

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [remainingCredits, setRemainingCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/profiles/${params.id}`, {
      cache: "no-store",
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not load profile.");
      setLoading(false);
      return;
    }
    setProfile(data.profile);
    setRemainingCredits(data.remainingCredits || 0);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleCreditUnlock() {
    if (!profile) return;
    setUnlocking(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/unlocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetProfileId: profile.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to unlock contact.");
      } else {
        setProfile(data.profile);
        setRemainingCredits(data.remainingCredits);
        setSuccessMsg(
          "Contact details unlocked! Visible for 30 days from today."
        );
        router.refresh();
      }
    } catch {
      setError("Network error while unlocking.");
    } finally {
      setUnlocking(false);
    }
  }

  function handleSilverPayUnlock() {
    if (!profile) return;
    setError("");
    setSuccessMsg("");
    startCheckout({
      planCode: "silver",
      targetProfileId: profile.id,
      onSuccess: () => {
        setSuccessMsg(
          "Silver ₹20 payment verified! Contact details unlocked for 30 days."
        );
        loadProfile();
        router.refresh();
      },
      onError: (msg) => setError(msg),
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-xl font-bold text-[#0E2A47]">
            {error || "Profile Not Found"}
          </h1>
          <Link
            href="/browse"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0E2A47] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  const expiryDateStr = profile.unlock_expires_at
    ? new Date(profile.unlock_expires_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {TestModal}

      <Link
        href="/browse"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#E11D64]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Profiles
      </Link>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/10 p-3.5 text-sm text-[#2E7D32]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left column: Photo & Quick Facts */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-80 w-full bg-gradient-to-br from-[#0E2A47]/10 via-slate-100 to-[#E11D64]/10">
              {profile.photo_url ? (
                <img
                  src={profile.photo_url}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-sm">
                    <User className="h-12 w-12 text-[#0E2A47]/40" />
                  </div>
                  <span className="mt-3 text-xs font-medium text-slate-500">
                    No photo uploaded
                  </span>
                </div>
              )}
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-bold text-[#0E2A47]">
                  {profile.full_name}
                </h1>
                <span className="rounded-full bg-[#E11D64]/10 px-3 py-1 text-xs font-bold text-[#E11D64]">
                  {profile.age} yrs
                </span>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-slate-600">
                <p className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E11D64]" />
                  <span>{profile.region}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 shrink-0 text-[#0E2A47]/70" />
                  <span>{profile.marital_status}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#3B9B3F]" />
                  <span>
                    {profile.religion} • {profile.caste}
                    {profile.subcaste ? ` (${profile.subcaste})` : ""}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Details + Contact Unlock */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold text-[#0E2A47]">
              Education &amp; Career
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
                  <GraduationCap className="h-4 w-4 text-[#E11D64]" />
                  Education
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0E2A47]">
                  {profile.education}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
                  <Briefcase className="h-4 w-4 text-[#0E2A47]" />
                  Occupation
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0E2A47]">
                  {profile.occupation}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-[#0E2A47]">
                About {profile.full_name.split(" ")[0]}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {profile.description || "No description provided."}
              </p>
            </div>
          </div>

          {/* Contact Details Box */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0E2A47]">
                {profile.is_unlocked ? (
                  <LockOpen className="h-5 w-5 text-[#3B9B3F]" />
                ) : (
                  <Lock className="h-5 w-5 text-[#E11D64]" />
                )}
                Contact Details
              </h2>

              {profile.is_unlocked && expiryDateStr ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B9B3F]/10 px-3 py-1 text-xs font-semibold text-[#2E7D32]">
                  <Clock className="h-3.5 w-3.5" />
                  Visible until {expiryDateStr}
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-500">
                  Unlocked contacts remain visible for 30 days
                </span>
              )}
            </div>

            {profile.is_unlocked && profile.contact ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <a
                  href={`mailto:${profile.contact.email}`}
                  className="flex flex-col rounded-2xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/5 p-4 transition-colors hover:bg-[#3B9B3F]/10"
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32]">
                    <Mail className="h-3.5 w-3.5" />
                    Email ID
                  </span>
                  <span className="mt-1.5 truncate text-sm font-bold text-[#0E2A47]">
                    {profile.contact.email}
                  </span>
                </a>

                <a
                  href={`tel:${profile.contact.phone}`}
                  className="flex flex-col rounded-2xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/5 p-4 transition-colors hover:bg-[#3B9B3F]/10"
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32]">
                    <Phone className="h-3.5 w-3.5" />
                    Phone Number
                  </span>
                  <span className="mt-1.5 text-sm font-bold text-[#0E2A47]">
                    {profile.contact.phone}
                  </span>
                </a>

                <a
                  href={`https://wa.me/${profile.contact.whatsapp.replace(
                    /\D/g,
                    ""
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col rounded-2xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/5 p-4 transition-colors hover:bg-[#3B9B3F]/10"
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32]">
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </span>
                  <span className="mt-1.5 text-sm font-bold text-[#0E2A47]">
                    {profile.contact.whatsapp}
                  </span>
                </a>
              </div>
            ) : (
              <div className="mt-5">
                <div className="grid gap-3 opacity-60 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Email ID
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-400">
                      ••••••@••••.com
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Phone Number
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-400">
                      +91 ••••••••••
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      WhatsApp
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-400">
                      +91 ••••••••••
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {remainingCredits > 0 && (
                    <button
                      type="button"
                      disabled={unlocking}
                      onClick={handleCreditUnlock}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3B9B3F] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2E7D32] disabled:opacity-60"
                    >
                      <LockOpen className="h-4 w-4" />
                      {unlocking
                        ? "Unlocking..."
                        : `Unlock with 1 Credit (${remainingCredits} left)`}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSilverPayUnlock}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E11D64] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BE1250] disabled:opacity-60"
                  >
                    <LockOpen className="h-4 w-4" />
                    {busy
                      ? "Preparing Checkout..."
                      : "Silver Unlock • ₹20 (30 Days)"}
                  </button>

                  <Link
                    href="/plans"
                    className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#0E2A47] hover:bg-slate-50"
                  >
                    View Packs
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
