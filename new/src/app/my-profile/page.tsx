"use client";

import { AlertCircle, CheckCircle2, Clock, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { MARITAL_STATUSES, REGIONS, RELIGIONS } from "@/lib/constants";
import type { PublicProfile, SubscriptionRecord } from "@/lib/types";

interface UnlockedItem {
  id: string;
  expires_at: string;
  profile: PublicProfile | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

export default function MyProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [credits, setCredits] = useState(0);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [unlocks, setUnlocks] = useState<UnlockedItem[]>([]);

  const [form, setForm] = useState({
    full_name: "",
    gender: "",
    age: 0,
    email: "",
    phone: "",
    whatsapp: "",
    marital_status: "",
    region: "",
    religion: "",
    caste: "",
    subcaste: "",
    education: "",
    occupation: "",
    description: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const [meRes, unlocksRes] = await Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }),
      fetch("/api/unlocks", { cache: "no-store" }),
    ]);
    const meData = await meRes.json();
    if (!meData.user) {
      router.push("/login");
      return;
    }

    const u = meData.user;
    setForm({
      full_name: u.full_name || "",
      gender: u.gender || "",
      age: u.age || 0,
      email: u.email || "",
      phone: u.phone || "",
      whatsapp: u.whatsapp || "",
      marital_status: u.marital_status || "Never married",
      region: u.region || "Tamil Nadu",
      religion: u.religion || "Hindu",
      caste: u.caste || "",
      subcaste: u.subcaste || "",
      education: u.education || "",
      occupation: u.occupation || "",
      description: u.description || "",
    });
    setCredits(meData.remainingCredits || 0);
    setSubscriptions(meData.subscriptions || []);

    if (unlocksRes.ok) {
      const uData = await unlocksRes.json();
      setUnlocks(uData.unlocks || []);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    Promise.resolve().then(loadData);
  }, [loadData]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/profiles/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed.");
      } else {
        setSuccess("Your matrimonial profile has been updated.");
        router.refresh();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleExportData() {
    const res = await fetch("/api/profiles/me/export", { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    const blob = new Blob([JSON.stringify(json, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "newlife-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw consent and deactivate/delete your account? This will sign you out and hide your profile."
    );
    if (!confirmed) return;
    const res = await fetch("/api/profiles/me", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  const labelClass =
    "mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase";
  const inputClass =
    "min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="animate-fade-up grid gap-8 lg:grid-cols-12">
        {/* Left: Account Summary & Contact Access */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <div className="flex items-center gap-3.5 border-b border-[#E5DFD2] pb-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#E5DFD2] bg-[#FAF8F4] font-display text-xl font-semibold text-[#0E2A47]">
                {getInitials(form.full_name || "NM")}
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0E2A47]">
                  {form.full_name}
                </h2>
                <p className="text-xs text-[#76808F]">
                  {form.gender} • {form.age} yrs
                </p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-[#E5DFD2] text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#76808F]">Approval Status</dt>
                <dd className="font-semibold text-[#1E5B46]">Pending / Active</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#76808F]">Contact Credits</dt>
                <dd className="font-semibold text-[#2F7D32]">{credits}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#76808F]">Active Credit Packs</dt>
                <dd className="font-semibold text-[#0E2A47]">
                  {subscriptions.length}
                </dd>
              </div>
            </dl>

            <Link
              href="/plans"
              className="mt-4 flex min-h-[40px] w-full items-center justify-center rounded-lg bg-[#0E2A47] text-xs font-semibold text-white transition-colors hover:bg-[#C81E5A]"
            >
              View Pricing &amp; Credits
            </Link>
          </div>

          <div className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <h3 className="text-xs font-semibold tracking-wider text-[#0E2A47] uppercase">
              Active Contact Access (30-Day Window)
            </h3>
            {unlocks.length === 0 ? (
              <p className="mt-3 text-xs text-[#76808F]">
                You have no active unlocked contacts right now.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#E5DFD2]">
                {unlocks.map((u) => {
                  if (!u.profile) return null;
                  const exp = new Date(u.expires_at).toLocaleDateString(
                    "en-IN",
                    { day: "numeric", month: "short" }
                  );
                  return (
                    <Link
                      key={u.id}
                      href={`/profiles/${u.profile.id}`}
                      className="block py-3 transition-colors hover:text-[#C81E5A]"
                    >
                      <p className="text-sm font-semibold text-[#0E2A47]">
                        {u.profile.full_name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#2F7D32]">
                        <Clock className="h-3 w-3" />
                        Access until {exp}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <h3 className="text-xs font-semibold tracking-wider text-[#1E5B46] uppercase">
              Privacy &amp; Data Controls
            </h3>
            <p className="mt-1.5 text-xs text-[#76808F]">
              Access a copy of your personal data or withdraw consent and
              deactivate your account.
            </p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={handleExportData}
                className="flex min-h-[38px] w-full items-center justify-center rounded-lg border border-[#E5DFD2] text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
              >
                Download My Data (JSON)
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="flex min-h-[38px] w-full items-center justify-center rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Withdraw Consent &amp; Delete Account
              </button>
            </div>
          </div>
        </aside>

        {/* Right: Edit My Matrimonial Profile */}
        <section className="lg:col-span-8">
          <div className="rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-8">
            <div className="border-b border-[#E5DFD2] pb-5">
              <h1 className="font-display text-3xl font-semibold text-[#0E2A47]">
                My Matrimonial Profile
              </h1>
              <p className="mt-1 text-xs text-[#76808F]">
                Email: {form.email} • Phone: {form.phone}
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#2F7D32]/30 bg-[#2F7D32]/10 p-3 text-xs text-[#2F7D32]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.full_name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, full_name: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>WhatsApp Number</label>
                  <input
                    type="tel"
                    required
                    value={form.whatsapp}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, whatsapp: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>

                <CustomSelect
                  label="Marital Status"
                  value={form.marital_status}
                  onChange={(val) =>
                    setForm((p) => ({ ...p, marital_status: val }))
                  }
                  options={MARITAL_STATUSES.map((m) => ({
                    value: m,
                    label: m,
                  }))}
                />

                <CustomSelect
                  label="Region"
                  value={form.region}
                  onChange={(val) => setForm((p) => ({ ...p, region: val }))}
                  options={REGIONS.map((r) => ({ value: r, label: r }))}
                />

                <CustomSelect
                  label="Religion"
                  value={form.religion}
                  onChange={(val) => setForm((p) => ({ ...p, religion: val }))}
                  options={RELIGIONS.map((r) => ({ value: r, label: r }))}
                />

                <div>
                  <label className={labelClass}>Community / Caste</label>
                  <input
                    type="text"
                    required
                    value={form.caste}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, caste: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Subcaste</label>
                  <input
                    type="text"
                    value={form.subcaste}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subcaste: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Education</label>
                  <input
                    type="text"
                    required
                    value={form.education}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, education: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Occupation</label>
                  <input
                    type="text"
                    required
                    value={form.occupation}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, occupation: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>About / Description</label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2.5 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10"
                  />
                </div>
              </div>

              <div className="border-t border-[#E5DFD2] pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0E2A47] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E5A] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
