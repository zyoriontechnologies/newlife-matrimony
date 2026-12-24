"use client";

import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
  LockOpen,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Bookmark,
  Heart,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useRazorpayCheckout } from "@/components/RazorpayCheckoutModal";
import type { PublicProfile } from "@/lib/types";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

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
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [shortlisted, setShortlisted] = useState(false);
  const [interestSent, setInterestSent] = useState(false);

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
    Promise.resolve().then(loadProfile);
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
        setError(data.error || "Failed to unlock contact details.");
      } else {
        setProfile(data.profile);
        setRemainingCredits(data.remainingCredits);
        setSuccessMsg(
          "Contact details unlocked. Access remains active for 30 days."
        );
        router.refresh();
      }
    } catch {
      setError("Network error while unlocking contact details.");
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
          "Payment confirmed. Contact details unlocked for 30 days."
        );
        loadProfile();
        router.refresh();
      },
      onError: (msg) => setError(msg),
    });
  }

  function handleCopy(field: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  }

  async function handleToggleShortlist() {
    if (!profile) return;
    const res = await fetch("/api/shortlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetProfileId: profile.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setShortlisted(Boolean(data.shortlisted));
      setSuccessMsg(
        data.shortlisted
          ? "Profile added to your shortlist."
          : "Profile removed from your shortlist."
      );
    }
  }

  async function handleSendInterest() {
    if (!profile) return;
    const res = await fetch("/api/interests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: profile.id }),
    });
    if (res.ok) {
      setInterestSent(true);
      setSuccessMsg("Interest sent successfully.");
    }
  }

  async function handleQuickMessage() {
    if (!profile) return;
    if (!profile.is_unlocked) {
      setError(
        "Please unlock this profile's contact details (Silver ₹20 or Credit Pack) to message them."
      );
      return;
    }
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        receiverId: profile.id,
        body: "Hello, I would like to connect and learn more about your profile.",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const convId = data?.conversation?.id;
      router.push(convId ? `/messages?conversationId=${convId}` : "/messages");
    } else {
      const data = await res.json();
      setError(data.error || "Could not start conversation.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-xl border border-[#E5DFD2] bg-white p-10">
          <AlertCircle className="mx-auto h-9 w-9 text-[#C81E5A]" />
          <h1 className="font-display mt-3 text-2xl font-semibold text-[#0E2A47]">
            {error || "Profile Not Found"}
          </h1>
          <Link
            href="/browse"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0E2A47] px-5 py-2.5 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Discover Profiles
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {TestModal}

      <Link
        href="/browse"
        className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#4A5565] uppercase transition-colors hover:text-[#C81E5A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Discover Profiles
      </Link>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#2F7D32]/30 bg-[#2F7D32]/10 p-3.5 text-xs text-[#2F7D32]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="animate-fade-up mt-5 grid gap-8 lg:grid-cols-12">
        {/* Left: Typographic Identity & Summary */}
        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-7">
            <div className="flex items-center gap-4 border-b border-[#E5DFD2] pb-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#E5DFD2] bg-[#FAF8F4] font-display text-2xl font-semibold text-[#0E2A47]">
                {getInitials(profile.full_name)}
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-3xl leading-tight font-semibold text-[#0E2A47]">
                  {profile.full_name}
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#4A5565]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C81E5A]" />
                  {profile.region}
                </p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-[#E5DFD2] text-xs">
              <div className="flex justify-between py-3">
                <dt className="text-[#76808F]">Gender</dt>
                <dd className="font-semibold text-[#141E28]">
                  {profile.gender}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#76808F]">Age</dt>
                <dd className="font-semibold text-[#141E28]">
                  {profile.age} years
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#76808F]">Marital Status</dt>
                <dd className="font-semibold text-[#141E28]">
                  {profile.marital_status}
                </dd>
              </div>
              <div className="flex justify-between pt-3">
                <dt className="text-[#76808F]">Religion</dt>
                <dd className="font-semibold text-[#141E28]">
                  {profile.religion}
                </dd>
              </div>
            </dl>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#E5DFD2] pt-4">
              <button
                type="button"
                onClick={handleSendInterest}
                disabled={interestSent}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1E5B46] px-3 text-xs font-semibold text-white hover:bg-[#164434] disabled:opacity-60"
              >
                <Heart className="h-3.5 w-3.5" />
                {interestSent ? "Interest Sent" : "Send Interest"}
              </button>
              <button
                type="button"
                onClick={handleToggleShortlist}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  shortlisted
                    ? "border-[#B5944B] bg-[#F5EFD9] text-[#8A6D29]"
                    : "border-[#E5DFD2] bg-white text-[#1E5B46] hover:border-[#1E5B46]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                {shortlisted ? "Shortlisted" : "Shortlist"}
              </button>
              <button
                type="button"
                onClick={handleQuickMessage}
                disabled={!profile.is_unlocked}
                className={`col-span-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  profile.is_unlocked
                    ? "border-[#1E5B46] bg-[#1E5B46] text-white hover:bg-[#164434]"
                    : "cursor-not-allowed border-[#E5DFD2] bg-[#FAF8F4] text-[#76808F]"
                }`}
              >
                {profile.is_unlocked ? (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Message Member
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Unlock Contact to Message
                  </>
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Right: Background, Career & Contact Access */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#0E2A47]">
              Background &amp; Career
            </h2>

            <dl className="mt-4 divide-y divide-[#E5DFD2] border-t border-[#E5DFD2] text-sm">
              <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                <dt className="text-xs font-semibold tracking-wide text-[#76808F] uppercase">
                  Community &amp; Subcaste
                </dt>
                <dd className="font-medium text-[#141E28] sm:col-span-2">
                  {profile.caste}
                  {profile.subcaste ? ` — ${profile.subcaste}` : ""}
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                <dt className="text-xs font-semibold tracking-wide text-[#76808F] uppercase">
                  Education
                </dt>
                <dd className="font-medium text-[#141E28] sm:col-span-2">
                  {profile.education}
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                <dt className="text-xs font-semibold tracking-wide text-[#76808F] uppercase">
                  Occupation
                </dt>
                <dd className="font-medium text-[#141E28] sm:col-span-2">
                  {profile.occupation}
                </dd>
              </div>
              <div className="grid gap-1 pt-3.5 sm:grid-cols-3 sm:gap-4">
                <dt className="text-xs font-semibold tracking-wide text-[#76808F] uppercase">
                  About
                </dt>
                <dd className="leading-relaxed text-[#4A5565] sm:col-span-2">
                  {profile.description || "No description provided."}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD2] pb-4">
              <div className="flex items-center gap-2">
                {profile.is_unlocked ? (
                  <LockOpen className="h-5 w-5 text-[#2F7D32]" />
                ) : (
                  <Lock className="h-5 w-5 text-[#C81E5A]" />
                )}
                <h2 className="font-display text-2xl font-semibold text-[#0E2A47]">
                  Contact Details
                </h2>
              </div>

              {profile.is_unlocked && expiryDateStr ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F7D32]">
                  <Clock className="h-3.5 w-3.5" />
                  Contact Access until {expiryDateStr} (30 days)
                </span>
              ) : (
                <span className="text-xs text-[#76808F]">
                  Contact details remain accessible for 30 days per unlock
                </span>
              )}
            </div>

            {profile.is_unlocked && profile.contact ? (
              <dl className="divide-y divide-[#E5DFD2] text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-[#2F7D32]" />
                    <div>
                      <dt className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                        Email Address
                      </dt>
                      <dd className="font-semibold text-[#0E2A47]">
                        <a
                          href={`mailto:${profile.contact.email}`}
                          className="hover:text-[#C81E5A] hover:underline"
                        >
                          {profile.contact.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("email", profile.contact!.email)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-medium text-[#4A5565] hover:border-[#0E2A47] hover:text-[#0E2A47]"
                  >
                    {copiedField === "email" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2F7D32]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-[#2F7D32]" />
                    <div>
                      <dt className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                        Phone Number
                      </dt>
                      <dd className="font-semibold text-[#0E2A47]">
                        <a
                          href={`tel:${profile.contact.phone}`}
                          className="hover:text-[#C81E5A] hover:underline"
                        >
                          {profile.contact.phone}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("phone", profile.contact!.phone)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-medium text-[#4A5565] hover:border-[#0E2A47] hover:text-[#0E2A47]"
                  >
                    {copiedField === "phone" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2F7D32]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-4 w-4 text-[#2F7D32]" />
                    <div>
                      <dt className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                        WhatsApp Number
                      </dt>
                      <dd className="font-semibold text-[#0E2A47]">
                        <a
                          href={`https://wa.me/${profile.contact.whatsapp.replace(
                            /\D/g,
                            ""
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-[#2F7D32] hover:underline"
                        >
                          {profile.contact.whatsapp}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("whatsapp", profile.contact!.whatsapp)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-medium text-[#4A5565] hover:border-[#0E2A47] hover:text-[#0E2A47]"
                  >
                    {copiedField === "whatsapp" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2F7D32]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </dl>
            ) : (
              <div className="mt-5">
                <dl className="divide-y divide-[#E5DFD2] text-sm opacity-65">
                  <div className="flex justify-between py-3">
                    <dt className="text-[#76808F]">Email Address</dt>
                    <dd className="font-mono text-xs text-[#76808F]">
                      ••••••@••••.com
                    </dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#76808F]">Phone Number</dt>
                    <dd className="font-mono text-xs text-[#76808F]">
                      +91 ••••••••••
                    </dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#76808F]">WhatsApp Number</dt>
                    <dd className="font-mono text-xs text-[#76808F]">
                      +91 ••••••••••
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {remainingCredits > 0 && (
                    <button
                      type="button"
                      disabled={unlocking}
                      onClick={handleCreditUnlock}
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#2F7D32] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#256628] disabled:opacity-60"
                    >
                      <LockOpen className="h-4 w-4" />
                      {unlocking
                        ? "Unlocking..."
                        : `Unlock Contact Details (1 Credit • ${remainingCredits} left)`}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSilverPayUnlock}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#C81E5A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A71549] disabled:opacity-60"
                  >
                    <LockOpen className="h-4 w-4" />
                    {busy
                      ? "Preparing Payment..."
                      : "Silver Contact Access • ₹20 (30 Days)"}
                  </button>

                  <Link
                    href="/plans"
                    className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#E5DFD2] bg-white px-5 py-2.5 text-sm font-semibold text-[#0E2A47] transition-colors hover:border-[#0E2A47]"
                  >
                    View Pricing
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
