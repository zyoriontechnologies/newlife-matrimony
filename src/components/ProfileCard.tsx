import { ArrowUpRight, Lock, LockOpen, MapPin } from "lucide-react";
import Link from "next/link";
import type { PublicProfile } from "@/lib/types";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

export function ProfileCard({
  profile,
  layout = "grid",
}: {
  profile: PublicProfile;
  layout?: "grid" | "list";
}) {
  const initials = getInitials(profile.full_name);

  if (layout === "list") {
    return (
      <Link
        href={`/profiles/${profile.id}`}
        className="group flex flex-col gap-4 rounded-xl border border-[#E5DFD2] bg-white p-4 transition-all duration-200 hover:border-[#0E2A47]/40 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] font-display text-lg font-semibold text-[#0E2A47]">
            {initials}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-semibold text-[#0E2A47] transition-colors group-hover:text-[#C81E5A]">
                {profile.full_name}
              </h3>
              <span className="text-xs font-medium text-[#76808F]">
                {profile.age} yrs • {profile.marital_status}
              </span>
            </div>

            <p className="mt-0.5 text-xs text-[#4A5565]">
              {profile.religion} • {profile.caste}
              {profile.subcaste ? ` (${profile.subcaste})` : ""} •{" "}
              <span className="font-medium text-[#0E2A47]">
                {profile.region}
              </span>
            </p>

            <p className="mt-1 truncate text-xs text-[#76808F]">
              {profile.education} — {profile.occupation}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#E5DFD2] pt-3 sm:border-t-0 sm:pt-0">
          {profile.is_unlocked ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F7D32]">
              <LockOpen className="h-3.5 w-3.5" />
              Contact Access Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#76808F]">
              <Lock className="h-3.5 w-3.5" />
              Contact Locked
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E2A47] group-hover:text-[#C81E5A]">
            View Profile
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex flex-col rounded-xl border border-[#E5DFD2] bg-white p-5 transition-all duration-200 hover:border-[#0E2A47]/40 hover:shadow-md hover:shadow-[#0E2A47]/5">
      <div className="flex items-start gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] font-display text-lg font-semibold text-[#0E2A47]">
          {initials}
        </div>
        <div className="min-w-0">
          <Link href={`/profiles/${profile.id}`}>
            <h3 className="font-display truncate text-2xl leading-tight font-semibold text-[#0E2A47] transition-colors group-hover:text-[#C81E5A]">
              {profile.full_name}
            </h3>
          </Link>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-xs font-medium text-[#4A5565]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C81E5A]" />
            <span>{profile.region}</span>
            <span className="mx-0.5 text-[#CFC6B4]">•</span>
            <span>{profile.age} yrs</span>
            <span className="mx-0.5 text-[#CFC6B4]">•</span>
            <span>{profile.marital_status}</span>
          </p>
        </div>
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-[#E5DFD2]/80 pt-3.5 text-xs">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-[#76808F]">Community</dt>
          <dd className="truncate font-medium text-[#141E28]">
            {profile.religion}, {profile.caste}
            {profile.subcaste ? ` (${profile.subcaste})` : ""}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-[#76808F]">Education</dt>
          <dd className="truncate font-medium text-[#141E28]">
            {profile.education}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-[#76808F]">Occupation</dt>
          <dd className="truncate font-medium text-[#141E28]">
            {profile.occupation}
          </dd>
        </div>
      </dl>

      {profile.description && (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#4A5565]">
          {profile.description}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-[#E5DFD2]/80 pt-4">
        {profile.is_unlocked ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F7D32]">
            <LockOpen className="h-3.5 w-3.5" />
            30-Day Access Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#76808F]">
            <Lock className="h-3.5 w-3.5" />
            Contact Locked
          </span>
        )}

        <Link
          href={`/profiles/${profile.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E2A47] transition-colors group-hover:text-[#C81E5A]"
        >
          {profile.is_unlocked ? "Contact Details" : "View Profile"}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
