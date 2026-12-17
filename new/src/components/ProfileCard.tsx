import { ArrowUpRight, Lock, LockOpen, MapPin, User } from "lucide-react";
import Link from "next/link";
import type { PublicProfile } from "@/lib/types";

export function ProfileCard({
  profile,
  layout = "grid",
}: {
  profile: PublicProfile;
  layout?: "grid" | "list";
}) {
  if (layout === "list") {
    return (
      <Link
        href={`/profiles/${profile.id}`}
        className="group flex flex-col gap-4 rounded-xl border border-[#E5DFD2] bg-white p-4 transition-all duration-200 hover:border-[#0E2A47]/40 hover:shadow-md hover:shadow-[#0E2A47]/5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E5DFD2] bg-[#F3EFE6]">
            {profile.photo_url ? (
              <img
                src={profile.photo_url}
                alt={profile.full_name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#0E2A47]/35">
                <User className="h-8 w-8" />
              </div>
            )}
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

            <p className="mt-1 text-xs text-[#4A5565]">
              {profile.religion} • {profile.caste}
              {profile.subcaste ? ` (${profile.subcaste})` : ""} •{" "}
              <span className="font-medium text-[#0E2A47]">
                {profile.region}
              </span>
            </p>

            <p className="mt-1.5 truncate text-xs text-[#76808F]">
              {profile.education} — {profile.occupation}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#E5DFD2] pt-3 sm:border-t-0 sm:pt-0">
          {profile.is_unlocked ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F7D32]">
              <LockOpen className="h-3.5 w-3.5" />
              Contact Unlocked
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
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5DFD2] bg-white transition-all duration-200 hover:border-[#0E2A47]/40 hover:shadow-lg hover:shadow-[#0E2A47]/5">
      <Link
        href={`/profiles/${profile.id}`}
        className="relative block h-56 w-full overflow-hidden bg-[#F3EFE6]"
      >
        {profile.photo_url ? (
          <img
            src={profile.photo_url}
            alt={profile.full_name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#F3EFE6] to-[#EBE5D8]/60">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E5DFD2] bg-white">
              <User className="h-7 w-7 text-[#0E2A47]/45" />
            </div>
            <span className="mt-2.5 text-[11px] font-medium tracking-wider text-[#76808F] uppercase">
              {profile.gender} • {profile.age} yrs
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link href={`/profiles/${profile.id}`}>
              <h3 className="font-display text-2xl leading-tight font-semibold text-[#0E2A47] transition-colors group-hover:text-[#C81E5A]">
                {profile.full_name}
              </h3>
            </Link>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#4A5565]">
              <MapPin className="h-3.5 w-3.5 text-[#C81E5A]" />
              {profile.region}
              <span className="mx-1 text-[#CFC6B4]">•</span>
              <span>{profile.age} yrs</span>
              <span className="mx-1 text-[#CFC6B4]">•</span>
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
              Unlocked (30d)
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
            {profile.is_unlocked ? "View Contact" : "View Profile"}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
