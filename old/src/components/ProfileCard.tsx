import {
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Lock,
  MapPin,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import type { PublicProfile } from "@/lib/types";

export function ProfileCard({ profile }: { profile: PublicProfile }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E11D64]/40 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="relative h-56 w-full overflow-hidden bg-gradient-to-br from-[#0E2A47]/10 via-slate-100 to-[#E11D64]/10">
        {profile.photo_url ? (
          <img
            src={profile.photo_url}
            alt={profile.full_name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-[#0E2A47]/40">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/80 shadow-sm">
              <User className="h-10 w-10 text-[#0E2A47]/50" />
            </div>
            <span className="mt-2 text-xs font-medium text-slate-500">
              {profile.gender} Profile
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#0E2A47] shadow-sm backdrop-blur">
          <span>{profile.age} yrs</span>
          <span className="text-slate-300">•</span>
          <span>{profile.marital_status}</span>
        </div>

        {profile.is_unlocked ? (
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#3B9B3F] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Unlocked
          </div>
        ) : (
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0E2A47]/85 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            <Lock className="h-3 w-3" />
            Contact Locked
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#0E2A47] group-hover:text-[#E11D64] transition-colors">
              {profile.full_name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#E11D64]" />
              {profile.region}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            <Sparkles className="h-3 w-3 text-[#E11D64]" />
            {profile.religion}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            {profile.caste}
            {profile.subcaste ? ` • ${profile.subcaste}` : ""}
          </span>
        </div>

        <div className="mt-3.5 space-y-1.5 text-xs text-slate-600">
          <p className="flex items-center gap-2 truncate">
            <GraduationCap className="h-4 w-4 shrink-0 text-[#0E2A47]/70" />
            <span className="truncate">{profile.education}</span>
          </p>
          <p className="flex items-center gap-2 truncate">
            <Briefcase className="h-4 w-4 shrink-0 text-[#0E2A47]/70" />
            <span className="truncate">{profile.occupation}</span>
          </p>
        </div>

        {profile.description && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {profile.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <Link
            href={`/profiles/${profile.id}`}
            className="flex w-full items-center justify-center rounded-xl bg-[#0E2A47] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#E11D64]"
          >
            {profile.is_unlocked ? "View Contact Details" : "View Full Profile"}
          </Link>
        </div>
      </div>
    </div>
  );
}
