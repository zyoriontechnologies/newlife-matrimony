"use client";

import { AlertCircle, ImagePlus, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import {
  GENDERS,
  MARITAL_STATUSES,
  MIN_AGE_BY_GENDER,
  REGIONS,
  RELIGIONS,
  calculateAge,
  type Gender,
} from "@/lib/constants";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: "",
    gender: "Male" as Gender,
    dob: "",
    marital_status: "Never married",
    region: "Tamil Nadu",
    religion: "Hindu",
    caste: "",
    subcaste: "",
    education: "",
    occupation: "",
    description: "",
    email: "",
    phone: "",
    whatsapp: "",
    password: "",
    photo_url: "",
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const currentAge = form.dob ? calculateAge(form.dob) : null;
  const minAge = MIN_AGE_BY_GENDER[form.gender];
  const ageInvalid = currentAge !== null && currentAge < minAge;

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
        setError(data.error || "Photo upload failed.");
      } else {
        setForm((prev) => ({ ...prev, photo_url: data.url }));
      }
    } catch {
      setError("Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (ageInvalid) {
      setError(
        `Minimum age requirement is ${minAge} years for ${form.gender} profiles.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setSubmitting(false);
        return;
      }
      router.push("/browse");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  const labelClass =
    "mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase";
  const inputClass =
    "min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-10">
        <div className="border-b border-[#E5DFD2] pb-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#2F7D32] uppercase">
            100% Free Registration
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#0E2A47] sm:text-4xl">
            Create Your Profile
          </h1>
          <p className="mt-1.5 text-sm text-[#4A5565]">
            Eligibility: 21+ years for Male, 18+ years for Female. Your Email,
            Phone &amp; WhatsApp remain private until unlocked.
          </p>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {/* Section 01 */}
          <section className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5DFD2] pb-2">
              <h2 className="text-xs font-semibold tracking-[0.15em] text-[#0E2A47] uppercase">
                01. Personal &amp; Regional Details
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5DFD2] bg-[#FAF8F4]">
                {form.photo_url ? (
                  <img
                    src={form.photo_url}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-6 w-6 text-[#76808F]" />
                )}
              </div>
              <div>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2A47] transition-colors hover:border-[#0E2A47]">
                  <ImagePlus className="h-3.5 w-3.5 text-[#C81E5A]" />
                  {uploading ? "Uploading..." : "Upload Profile Photo (Optional)"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <p className="mt-1 text-[11px] text-[#76808F]">
                  JPG, PNG or WebP up to 5 MB.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Full Name <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, full_name: e.target.value }))
                  }
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              <CustomSelect
                label="Gender"
                required
                value={form.gender}
                onChange={(val) =>
                  setForm((p) => ({ ...p, gender: val as Gender }))
                }
                options={GENDERS.map((g) => ({ value: g, label: g }))}
              />

              <div>
                <label className={labelClass}>
                  Date of Birth <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={form.dob}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dob: e.target.value }))
                  }
                  className={inputClass}
                />
                {currentAge !== null && (
                  <p
                    className={`mt-1 text-xs font-medium ${
                      ageInvalid ? "text-red-600" : "text-[#2F7D32]"
                    }`}
                  >
                    Age: {currentAge} yrs{" "}
                    {ageInvalid
                      ? `(Minimum ${minAge} required for ${form.gender})`
                      : "— Eligible"}
                  </p>
                )}
              </div>

              <CustomSelect
                label="Marital Status"
                required
                value={form.marital_status}
                onChange={(val) =>
                  setForm((p) => ({ ...p, marital_status: val }))
                }
                options={MARITAL_STATUSES.map((m) => ({ value: m, label: m }))}
              />

              <CustomSelect
                label="Region"
                required
                value={form.region}
                onChange={(val) => setForm((p) => ({ ...p, region: val }))}
                options={REGIONS.map((r) => ({ value: r, label: r }))}
              />
            </div>
          </section>

          {/* Section 02 */}
          <section className="space-y-5">
            <div className="border-b border-[#E5DFD2] pb-2">
              <h2 className="text-xs font-semibold tracking-[0.15em] text-[#0E2A47] uppercase">
                02. Community, Education &amp; Career
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <CustomSelect
                label="Religion"
                required
                value={form.religion}
                onChange={(val) => setForm((p) => ({ ...p, religion: val }))}
                options={RELIGIONS.map((r) => ({ value: r, label: r }))}
              />

              <div>
                <label className={labelClass}>
                  Caste <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.caste}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, caste: e.target.value }))
                  }
                  placeholder="e.g. Brahmin, Nair, Reddy"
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
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Education <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.education}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, education: e.target.value }))
                  }
                  placeholder="e.g. B.E. Computer Science, MBA"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Occupation <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.occupation}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, occupation: e.target.value }))
                  }
                  placeholder="e.g. Software Engineer, Chennai"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>About / Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Write a brief introduction about yourself, family background, and partner preferences..."
                className="w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2.5 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10"
              />
            </div>
          </section>

          {/* Section 03 */}
          <section className="space-y-5">
            <div className="border-b border-[#E5DFD2] pb-2">
              <h2 className="text-xs font-semibold tracking-[0.15em] text-[#0E2A47] uppercase">
                03. Login &amp; Contact Details
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Email ID <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Phone Number <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="10-digit mobile number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  WhatsApp Number <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, whatsapp: e.target.value }))
                  }
                  placeholder="WhatsApp number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Password <span className="text-[#C81E5A]">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  placeholder="Minimum 6 characters"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-[#E5DFD2] pt-6">
            <button
              type="submit"
              disabled={submitting || uploading}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0E2A47] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C81E5A] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating Profile..." : "Complete Free Registration"}
            </button>

            <p className="mt-4 text-center text-xs text-[#4A5565]">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#C81E5A] hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
