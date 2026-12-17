"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ImagePlus,
  Save,
  Sparkles,
  User,
} from "lucide-react";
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

export default function MyProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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
    photo_url: "",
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
      photo_url: u.photo_url || "",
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
    loadData();
  }, [loadData]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        setForm((p) => ({ ...p, photo_url: data.url }));
      }
    } catch {
      setError("Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  }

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
        setSuccess("Your profile has been updated.");
        router.refresh();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-white" />
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-[#E11D64] focus:ring-2 focus:ring-[#E11D64]/15";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Plan Credits & Unlocked Contacts */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
                {form.photo_url ? (
                  <img
                    src={form.photo_url}
                    alt={form.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6 text-slate-400" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-[#0E2A47]">{form.full_name}</h2>
                <p className="text-xs text-slate-500">
                  {form.gender} • {form.age} yrs
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/5 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32]">
                  <Sparkles className="h-4 w-4" />
                  Contact Credits
                </span>
                <span className="text-xl font-extrabold text-[#0E2A47]">
                  {credits}
                </span>
              </div>
              {subscriptions.length > 0 && (
                <p className="mt-1.5 text-[11px] text-slate-600">
                  {subscriptions.length} active plan(s)
                </p>
              )}
              <Link
                href="/plans"
                className="mt-3 block w-full rounded-xl bg-[#0E2A47] py-2 text-center text-xs font-semibold text-white hover:bg-[#E11D64]"
              >
                Buy More Credits
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-[#0E2A47]">
              Unlocked Contacts (30-Day Window)
            </h3>
            {unlocks.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                You have no active unlocked contacts right now.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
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
                      className="block rounded-xl border border-slate-200 p-3 transition-colors hover:border-[#E11D64]"
                    >
                      <p className="text-sm font-semibold text-[#0E2A47]">
                        {u.profile.full_name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#3B9B3F]">
                        <Clock className="h-3 w-3" />
                        Visible until {exp}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Edit Profile Form */}
        <div className="lg:col-span-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold text-[#0E2A47]">
              Edit My Profile
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Email: {form.email} • Phone: {form.phone}
            </p>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#3B9B3F]/30 bg-[#3B9B3F]/10 p-3 text-sm text-[#2E7D32]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  {form.photo_url ? (
                    <img
                      src={form.photo_url}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-slate-400" />
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0E2A47] hover:border-[#E11D64]">
                  <ImagePlus className="h-4 w-4 text-[#E11D64]" />
                  {uploading ? "Uploading..." : "Change Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Full Name
                  </label>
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    WhatsApp Number
                  </label>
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Caste
                  </label>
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Subcaste
                  </label>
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Education
                  </label>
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Occupation
                  </label>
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    About / Description
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E11D64] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#BE1250] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
