"use client";

import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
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
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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

  const activeFilters: { key: string; label: string; clear: () => void }[] = [
    region && { key: "region", label: region, clear: () => setRegion("") },
    maritalStatus && {
      key: "marital",
      label: maritalStatus,
      clear: () => setMaritalStatus(""),
    },
    religion && {
      key: "religion",
      label: religion,
      clear: () => setReligion(""),
    },
    caste && {
      key: "caste",
      label: `Caste: ${caste}`,
      clear: () => setCaste(""),
    },
    subcaste && {
      key: "subcaste",
      label: `Subcaste: ${subcaste}`,
      clear: () => setSubcaste(""),
    },
    minAge && {
      key: "minAge",
      label: `Min ${minAge} yrs`,
      clear: () => setMinAge(""),
    },
    maxAge && {
      key: "maxAge",
      label: `Max ${maxAge} yrs`,
      clear: () => setMaxAge(""),
    },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const targetLabel =
    viewerGender === "Male"
      ? "Female Profiles"
      : viewerGender === "Female"
      ? "Male Profiles"
      : "Matching Profiles";

  const inputClass =
    "min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD2] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#C81E5A] uppercase">
            {targetLabel}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#0E2A47] sm:text-4xl">
            Discover Profiles
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#76808F]">
            {loading
              ? "Updating..."
              : `${profiles.length} ${
                  profiles.length === 1 ? "profile" : "profiles"
                }`}
          </span>

          <div
            className="inline-flex rounded-lg border border-[#E5DFD2] bg-white p-0.5"
            role="group"
            aria-label="View density"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-[#0E2A47] text-white"
                  : "text-[#76808F] hover:text-[#0E2A47]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-[#0E2A47] text-white"
                  : "text-[#76808F] hover:text-[#0E2A47]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Streamlined Filter Bar */}
      <div className="mt-5 rounded-xl border border-[#E5DFD2] bg-white p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Refine your search: name, education, occupation..."
              className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-3.5 pl-10 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10"
            />
          </div>

          <div className="md:col-span-3">
            <CustomSelect
              value={region}
              onChange={setRegion}
              placeholder="All Regions"
              options={[
                { value: "", label: "All Regions" },
                ...REGIONS.map((r) => ({ value: r, label: r })),
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <CustomSelect
              value={maritalStatus}
              onChange={setMaritalStatus}
              placeholder="Marital Status"
              options={[
                { value: "", label: "All Marital Statuses" },
                ...MARITAL_STATUSES.map((m) => ({ value: m, label: m })),
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                showMoreFilters
                  ? "border-[#0E2A47] bg-[#0E2A47] text-white"
                  : "border-[#E5DFD2] bg-[#FAF8F4] text-[#0E2A47] hover:border-[#0E2A47]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              More Filters
            </button>
          </div>
        </div>

        {showMoreFilters && (
          <div className="animate-dropdown-in mt-3 grid gap-3 border-t border-[#E5DFD2] pt-3 sm:grid-cols-2 lg:grid-cols-5">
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
              placeholder="Caste (e.g. Nair)"
              className={inputClass}
            />
            <input
              type="text"
              value={subcaste}
              onChange={(e) => setSubcaste(e.target.value)}
              placeholder="Subcaste"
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
        )}

        {activeFilters.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E5DFD2]/70 pt-3">
            {activeFilters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={f.clear}
                className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD2] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#0E2A47] hover:border-[#C81E5A]"
              >
                <span>{f.label}</span>
                <X className="h-3 w-3 text-[#76808F]" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#C81E5A] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-xl border border-[#E5DFD2] bg-white"
            />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E5DFD2] bg-white p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#0E2A47]">
            No matching profiles found
          </h2>
          <p className="mt-1.5 text-sm text-[#4A5565]">
            Adjust or clear your active filters to view more profiles.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-[#0E2A47] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C81E5A]"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "list" ? (
        <div className="mt-6 space-y-3">
          {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} layout="list" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} layout="grid" />
          ))}
        </div>
      )}
    </div>
  );
}
