"use client";

import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  UserPlus,
} from "lucide-react";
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

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-[#E11D64] focus:ring-2 focus:ring-[#E11D64]/15";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="border-b border-slate-100 pb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#3B9B3F]/10 px-3 py-1 text-xs font-semibold text-[#2E7D32]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            100% Free Registration
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#0E2A47] sm:text-3xl">
            Create Your NewLife Matrimony Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Minimum age: 21 years for Male, 18 years for Female. Your Email,
            Phone &amp; WhatsApp stay hidden until unlocked.
          </p>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Photo upload */}
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {form.photo_url ? (
                <img
                  src={form.photo_url}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus className="h-7 w-7 text-slate-400" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#0E2A47]">
                Profile Photo (Optional)
              </p>
              <p className="text-xs text-slate-500">
                JPG, PNG or WebP up to 5 MB. Stored securely.
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E2A47] hover:border-[#E11D64]">
                <ImagePlus className="h-3.5 w-3.5 text-[#E11D64]" />
                {uploading ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name <span className="text-[#E11D64]">*</span>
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
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Date of Birth <span className="text-[#E11D64]">*</span>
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
                    ageInvalid ? "text-red-600" : "text-[#3B9B3F]"
                  }`}
                >
                  Age: {currentAge} years{" "}
                  {ageInvalid
                    ? `(Minimum ${minAge} required for ${form.gender})`
                    : "(Eligible)"}
                </p>
              )}
            </div>

            <CustomSelect
              label="Marital Status"
              required
              value={form.marital_status}
              onChange={(val) => setForm((p) => ({ ...p, marital_status: val }))}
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

          {/* Cultural Info */}
          <div className="grid gap-4 sm:grid-cols-3">
            <CustomSelect
              label="Religion"
              required
              value={form.religion}
              onChange={(val) => setForm((p) => ({ ...p, religion: val }))}
              options={RELIGIONS.map((r) => ({ value: r, label: r }))}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Caste <span className="text-[#E11D64]">*</span>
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
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Subcaste
              </label>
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

          {/* Education & Occupation */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Education <span className="text-[#E11D64]">*</span>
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
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Occupation <span className="text-[#E11D64]">*</span>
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

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              About / Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Write a brief introduction about yourself, family values, and partner preferences..."
              className={inputClass}
            />
          </div>

          {/* Contact & Login Credentials */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h2 className="text-sm font-bold text-[#0E2A47]">
              Login &amp; Contact Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              You can log in using your Email ID or Phone Number + Password.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email ID <span className="text-[#E11D64]">*</span>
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
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Phone Number <span className="text-[#E11D64]">*</span>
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
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  WhatsApp Number <span className="text-[#E11D64]">*</span>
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
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password <span className="text-[#E11D64]">*</span>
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
          </div>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E11D64] py-3.5 text-sm font-semibold text-white shadow-md shadow-[#E11D64]/20 transition-colors hover:bg-[#BE1250] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? "Creating Profile..." : "Complete Free Registration"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#E11D64] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
