"use client";

import {
  CreditCard,
  LogIn,
  LogOut,
  Menu,
  Search,
  Sparkles,
  User,
  UserPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface NavUser {
  id: string;
  full_name: string;
  gender: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setUser(data.user || null);
        setCredits(data.remainingCredits || 0);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCredits(0);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLinkClass = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-[#E11D64]/10 text-[#E11D64]"
        : "text-slate-700 hover:bg-slate-100 hover:text-[#0E2A47]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="NewLife Matrimony"
            className="h-11 w-11 rounded-xl border border-slate-100 object-contain bg-white p-0.5 shadow-sm"
          />
          <div className="leading-tight">
            <div className="text-lg font-bold tracking-tight">
              <span className="text-[#0E2A47]">NEW</span>
              <span className="text-[#E11D64]">LIFE</span>
            </div>
            <div className="text-[10px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
              Matrimony
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {user && (
            <Link href="/browse" className={navLinkClass("/browse")}>
              <Search className="h-4 w-4" />
              Browse Profiles
            </Link>
          )}
          <Link href="/plans" className={navLinkClass("/plans")}>
            <CreditCard className="h-4 w-4" />
            Membership Plans
          </Link>
          {user && (
            <Link href="/my-profile" className={navLinkClass("/my-profile")}>
              <User className="h-4 w-4" />
              My Profile
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-100" />
          ) : user ? (
            <>
              <Link
                href="/plans"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#3B9B3F]/30 bg-[#3B9B3F]/10 px-3 py-1.5 text-xs font-semibold text-[#2E7D32] transition-colors hover:bg-[#3B9B3F]/15"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {credits} {credits === 1 ? "Credit" : "Credits"}
              </Link>
              <span className="text-sm font-medium text-slate-700">
                {user.full_name.split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-[#0E2A47] transition-colors hover:bg-slate-50"
              >
                <LogIn className="h-4 w-4" />
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E11D64] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BE1250]"
              >
                <UserPlus className="h-4 w-4" />
                Register Free
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {user && (
              <Link
                href="/browse"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass("/browse")}
              >
                <Search className="h-4 w-4" />
                Browse Profiles
              </Link>
            )}
            <Link
              href="/plans"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/plans")}
            >
              <CreditCard className="h-4 w-4" />
              Membership Plans
            </Link>
            {user && (
              <Link
                href="/my-profile"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass("/my-profile")}
              >
                <User className="h-4 w-4" />
                My Profile
              </Link>
            )}
            <div className="my-2 border-t border-slate-100" />
            {user ? (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  {user.full_name} ({credits} credits)
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-sm font-medium text-[#0E2A47]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-[#E11D64] py-2 text-center text-sm font-semibold text-white"
                >
                  Register Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
