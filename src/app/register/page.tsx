"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Trash2,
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

const STEPS = [
  "Personal & Community",
  "Career & Family",
  "Preferences & Photos",
  "Account & Contact",
];

const EMPLOYMENT_TYPES = [
  "Private Sector",
  "Government / PSU",
  "Business / Entrepreneur",
  "Self-Employed / Professional",
  "Not Working",
];

const FAMILY_TYPES = ["Nuclear", "Joint", "Extended"];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    gender: "Male" as Gender,
    dob: "",
    height: "",
    marital_status: "Never married",
    region: "Tamil Nadu",
    location: "",
    religion: "Hindu",
    caste: "",
    subcaste: "",
    mother_tongue: "",
    education: "",
    employment_type: "Private Sector",
    occupation: "",
    income: "",
    father_occupation: "",
    mother_occupation: "",
    family_type: "Nuclear",
    family_values: "Moderate",
    preferred_age_min: "21",
    preferred_age_max: "35",
    description: "",
    photos: [] as string[],
    email: "",
    phone: "",
    whatsapp: "",
    password: "",
    consentAccepted: false,
  });

  const currentAge = form.dob ? calculateAge(form.dob) : null;
  const minAge = MIN_AGE_BY_GENDER[form.gender];
  const ageInvalid = currentAge !== null && currentAge < minAge;

  function validateStep(currentStep: number): string | null {
    if (currentStep === 0) {
      if (!form.full_name.trim()) return "Please enter your full name.";
      if (!form.dob) return "Please select your date of birth.";
      if (ageInvalid) {
        return `Minimum marriage age requirement is ${minAge} years for ${form.gender} profiles.`;
      }
      if (!form.caste.trim()) return "Please enter your community / caste.";
    }
    if (currentStep === 1) {
      if (!form.education.trim()) return "Please enter your education.";
      if (!form.occupation.trim()) return "Please enter your occupation.";
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (form.photos.length >= 5) {
      setError("Maximum 5 photographs allowed per profile.");
      return;
    }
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
        setForm((p) => ({ ...p, photos: [...p.photos, data.url] }));
      }
    } catch {
      setError("Failed to upload photograph.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const stepErr = validateStep(0) || validateStep(1);
    if (stepErr) {
      setError(stepErr);
      return;
    }
    if (!form.email.trim() || !form.phone.trim() || form.password.length < 6) {
      setError("Please provide valid Email, Phone, and Password (6+ chars).");
      return;
    }
    if (!form.consentAccepted) {
      setError("Please review and accept the Privacy Policy consent notice.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        photo_url: form.photos[0] || "",
        family_details: {
          father_occupation: form.father_occupation,
          mother_occupation: form.mother_occupation,
          family_type: form.family_type,
          family_values: form.family_values,
        },
        partner_preferences: {
          min_age: Number(form.preferred_age_min) || 18,
          max_age: Number(form.preferred_age_max) || 40,
        },
      };

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setSubmitting(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  const labelClass =
    "mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase";
  const inputClass =
    "min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm text-[#141E28] outline-none transition-colors focus:border-[#1E5B46] focus:ring-2 focus:ring-[#1E5B46]/10";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-6 sm:p-10">
        <div className="border-b border-[#E5DFD2] pb-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
            100% Free Profile Registration
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1E5B46] sm:text-4xl">
            Create Free Profile
          </h1>

          {/* Step Indicator */}
          <div className="mt-5 grid grid-cols-4 gap-2">
            {STEPS.map((label, idx) => (
              <div key={label} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    idx <= step ? "bg-[#1E5B46]" : "bg-[#EBE5D8]"
                  }`}
                />
                <p
                  className={`hidden text-[11px] font-medium sm:block ${
                    idx === step ? "text-[#1E5B46]" : "text-[#76808F]"
                  }`}
                >
                  {idx + 1}. {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-6">
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Full Name <span className="text-[#B5944B]">*</span>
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
                  Date of Birth <span className="text-[#B5944B]">*</span>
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
                      ageInvalid ? "text-red-600" : "text-[#1E5B46]"
                    }`}
                  >
                    Age: {currentAge} yrs{" "}
                    {ageInvalid
                      ? `(Minimum ${minAge} required for ${form.gender})`
                      : "— Eligible"}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Height</label>
                <input
                  type="text"
                  value={form.height}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, height: e.target.value }))
                  }
                  placeholder="e.g. 5 ft 8 in (173 cm)"
                  className={inputClass}
                />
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

              <div>
                <label className={labelClass}>City / Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, location: e.target.value }))
                  }
                  placeholder="e.g. Chennai, Kochi, Bengaluru"
                  className={inputClass}
                />
              </div>

              <CustomSelect
                label="Religion"
                required
                value={form.religion}
                onChange={(val) => setForm((p) => ({ ...p, religion: val }))}
                options={RELIGIONS.map((r) => ({ value: r, label: r }))}
              />

              <div>
                <label className={labelClass}>Mother Tongue</label>
                <input
                  type="text"
                  value={form.mother_tongue}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, mother_tongue: e.target.value }))
                  }
                  placeholder="e.g. Tamil, Malayalam, Hindi"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Community / Caste <span className="text-[#B5944B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.caste}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, caste: e.target.value }))
                  }
                  placeholder="e.g. Iyer, Nair, Reddy"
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
          )}

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Highest Education <span className="text-[#B5944B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.education}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, education: e.target.value }))
                  }
                  placeholder="e.g. B.Tech Computer Science, MBA"
                  className={inputClass}
                />
              </div>

              <CustomSelect
                label="Employment Sector"
                value={form.employment_type}
                onChange={(val) =>
                  setForm((p) => ({ ...p, employment_type: val }))
                }
                options={EMPLOYMENT_TYPES.map((e) => ({ value: e, label: e }))}
              />

              <div>
                <label className={labelClass}>
                  Occupation <span className="text-[#B5944B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.occupation}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, occupation: e.target.value }))
                  }
                  placeholder="e.g. Software Engineer"
                  className={inputClass}
                />
              </div>

              {form.employment_type !== "Not Working" && (
                <div className="sm:col-span-2">
                  <label className={labelClass}>Annual Income Range</label>
                  <input
                    type="text"
                    value={form.income}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, income: e.target.value }))
                    }
                    placeholder="e.g. ₹12–18 LPA (Optional)"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>Father&apos;s Occupation</label>
                <input
                  type="text"
                  value={form.father_occupation}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      father_occupation: e.target.value,
                    }))
                  }
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Mother&apos;s Occupation</label>
                <input
                  type="text"
                  value={form.mother_occupation}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      mother_occupation: e.target.value,
                    }))
                  }
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>

              <CustomSelect
                label="Family Type"
                value={form.family_type}
                onChange={(val) => setForm((p) => ({ ...p, family_type: val }))}
                options={FAMILY_TYPES.map((f) => ({ value: f, label: f }))}
              />

              <div>
                <label className={labelClass}>Family Values</label>
                <input
                  type="text"
                  value={form.family_values}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, family_values: e.target.value }))
                  }
                  placeholder="Traditional / Moderate"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Preferred Min Age</label>
                  <input
                    type="number"
                    min={18}
                    max={70}
                    value={form.preferred_age_min}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        preferred_age_min: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Preferred Max Age</label>
                  <input
                    type="number"
                    min={18}
                    max={75}
                    value={form.preferred_age_max}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        preferred_age_max: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  About &amp; Partner Preferences
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Share your background, values, and what you seek in a life partner..."
                  className="w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2.5 text-sm text-[#141E28] outline-none focus:border-[#1E5B46] focus:ring-2 focus:ring-[#1E5B46]/10"
                />
              </div>

              <div className="border-t border-[#E5DFD2] pt-4">
                <div className="flex items-center justify-between">
                  <span className={labelClass}>
                    Profile Photographs ({form.photos.length}/5)
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Add Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading || form.photos.length >= 5}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-[11px] text-[#76808F]">
                  Optional. Up to 5 photographs; moderated before public
                  display.
                </p>

                {form.photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {form.photos.map((url, idx) => (
                      <div
                        key={url + idx}
                        className="relative h-20 w-20 overflow-hidden rounded-lg border border-[#E5DFD2]"
                      >
                        <img
                          src={url}
                          alt={`Upload ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              photos: p.photos.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove photo"
                          className="absolute top-1 right-1 rounded bg-white/90 p-1 text-red-600 shadow"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Email Address <span className="text-[#B5944B]">*</span>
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
                  Phone Number <span className="text-[#B5944B]">*</span>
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
                  WhatsApp Number <span className="text-[#B5944B]">*</span>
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
                  Password <span className="text-[#B5944B]">*</span>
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
              <div className="sm:col-span-2 pt-2">
                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A5565]">
                  <input
                    type="checkbox"
                    checked={form.consentAccepted}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        consentAccepted: e.target.checked,
                      }))
                    }
                    className="mt-0.5"
                  />
                  <span>
                    I consent to NewLife Matrimony collecting and processing my
                    profile details solely for matrimonial matchmaking, in
                    accordance with the{" "}
                    <Link
                      href="/privacy-policy"
                      className="font-semibold text-[#1E5B46] underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-[#E5DFD2] pt-6">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E5DFD2] bg-white px-4 py-2 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </button>
            ) : (
              <Link
                href="/login"
                className="text-xs font-semibold text-[#1E5B46] hover:underline"
              >
                Already registered? Sign In
              </Link>
            )}

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#1E5B46] px-5 py-2 text-xs font-semibold text-white hover:bg-[#164434]"
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || uploading}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E5B46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#164434] disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {submitting ? "Creating Profile..." : "Create Free Profile"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
