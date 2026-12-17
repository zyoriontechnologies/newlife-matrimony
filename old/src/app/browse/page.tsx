"use client";

import { Filter, RotateCcw, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProfileCard } from "@/components/ProfileCard";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { MARITAL_STATUSES, REGIONS, RELIGIONS } from "@/lib/constants";
import type { PublicProfile } from "@/lib/types";

export default function BrowsePage() {
  const router = useRouter();
  const [viewerGender, setViewerGender] = useState<string>("");
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [region, setRegion] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [religion, setReligion] = useState("");
  const [caste, setCaste] = useState("");
  const [subcaste, setSubcaste] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [search, setSearch] = useState("");

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (region) params.set("region", region);
    if (maritalStatus) params.set("marital_status", maritalStatus);
    if (religion) params.set("religion", religion);
    if (caste) params.set("caste", caste);
    if (subcaste) params.set("subcaste", subcaste);
    if (minAge) params.set("minAge", minAge);
    if (maxAge) params.set("maxAge", maxAge);
    if (search) params.set("search", search);

    const res = await fetch(`/api/profiles?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setProfiles(data.profiles || []);
    setLoading(false);
  }, [
    region,
    maritalStatus,
    religion,
    caste,
    subcaste,
    minAge,
    maxAge,
    search,
    router,
  ]);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push("/login");
          return;
        }
        setViewerGender(data.user.gender);
        fetchProfiles();
      });
  }, [fetchProfiles, router]);

  function resetFilters() {
    setRegion("");
    setMaritalStatus("");
    setReligion("");
    setCaste("");
    setSubcaste("");
    setMinAge("");
    setMaxAge("");
    setSearch("");
  }

  const targetLabel =
    viewerGender === "Male"
      ? "Female Profiles"
      : viewerGender === "Female"
      ? "Male Profiles"
      : "Matching Profiles";

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-[#E11D64] focus:ring-2 focus:ring-[#E11D64]/15";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0E2A47]/10 px-3 py-1 text-xs font-semibold text-[#0E2A47]">
            <Users className="h-3.5 w-3.5 text-[#E11D64]" />
            Showing {targetLabel}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#0E2A47] sm:text-3xl">
            Browse Profiles
          </h1>
        </div>
        <p className="text-sm text-slate-500">
          {loading
            ? "Searching..."
            : `${profiles.length} ${
                profiles.length === 1 ? "profile" : "profiles"
              } found`}
        </p>
      </div>

      {/* Filters Panel */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0E2A47]">
            <Filter className="h-4 w-4 text-[#E11D64]" />
            Filter Matches
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#E11D64]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, education, job..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none focus:border-[#E11D64] focus:ring-2 focus:ring-[#E11D64]/15"
            />
          </div>

          <CustomSelect
            value={region}
            onChange={setRegion}
            placeholder="All Regions"
            options={[
              { value: "", label: "All Regions" },
              ...REGIONS.map((r) => ({ value: r, label: r })),
            ]}
          />

          <CustomSelect
            value={maritalStatus}
            onChange={setMaritalStatus}
            placeholder="All Marital Statuses"
            options={[
              { value: "", label: "All Marital Statuses" },
              ...MARITAL_STATUSES.map((m) => ({ value: m, label: m })),
            ]}
          />

          <CustomSelect
            value={religion}
            onChange={setReligion}
            placeholder="All Religions"
            options={[
              { value: "", label: "All Religions" },
              ...RELIGIONS.map((r) => ({ value: r, label: r })),
            ]}
          />

          <input
            type="text"
            value={caste}
            onChange={(e) => setCaste(e.target.value)}
            placeholder="Filter by Caste (e.g. Nair)"
            className={inputClass}
          />

          <input
            type="text"
            value={subcaste}
            onChange={(e) => setSubcaste(e.target.value)}
            placeholder="Filter by Subcaste"
            className={inputClass}
          />

          <input
            type="number"
            min={18}
            max={80}
            value={minAge}
            onChange={(e) => setMinAge(e.target.value)}
            placeholder="Min Age"
            className={inputClass}
          />

          <input
            type="number"
            min={18}
            max={80}
            value={maxAge}
            onChange={(e) => setMaxAge(e.target.value)}
            placeholder="Max Age"
            className={inputClass}
          />
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-[#0E2A47]">
            No profiles match your current filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing some filters to see more matches.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[#E11D64] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE1250]"
          >
            Show All Profiles
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>
      )}
    </div>
  );
}
