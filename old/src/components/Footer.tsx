import { HeartHandshake, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <HeartHandshake className="h-5 w-5 text-[#E11D64]" />
          <span className="font-semibold text-[#0E2A47]">
            NewLife Matrimony
          </span>
          <span className="text-slate-400">•</span>
          <span>South & North Indian Matrimonial Portal</span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link href="/plans" className="hover:text-[#E11D64]">
            Plans
          </Link>
          <Link href="/register" className="hover:text-[#E11D64]">
            Free Registration
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#3B9B3F]">
            <ShieldCheck className="h-4 w-4" />
            Verified Contact Unlocks (30-Day Access)
          </span>
        </div>
      </div>
    </footer>
  );
}
