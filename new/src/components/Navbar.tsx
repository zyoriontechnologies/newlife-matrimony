"use client";

import { ArrowRight, LogOut, Menu, X } from "lucide-react";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    `relative py-5 text-sm font-medium transition-colors ${
      pathname === href
        ? "text-[#0E2A47] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#C81E5A]"
        : "text-[#4A5565] hover:text-[#0E2A47]"
    }`;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? "border-b border-[#E5DFD2] bg-[#FAF8F4]/95 backdrop-blur-md"
          : "border-b border-[#E5DFD2]/70 bg-[#FAF8F4]"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-90"
        >
          <img
            src="/logo.jpg"
            alt="NewLife Matrimony"
            className="h-9 w-9 rounded-md border border-[#E5DFD2] bg-white object-contain p-0.5"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-tight text-[#0E2A47]">
              New<span className="text-[#C81E5A]">Life</span> Matrimony
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-[#76808F] uppercase">
              Direct. Respectful. Transparent.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {user && (
            <Link href="/browse" className={navLinkClass("/browse")}>
              Discover Profiles
            </Link>
          )}
          <Link href="/plans" className={navLinkClass("/plans")}>
            Pricing
          </Link>
          {user && (
            <Link href="/my-profile" className={navLinkClass("/my-profile")}>
              My Matrimonial Profile
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {loading ? (
            <div className="h-8 w-32 animate-pulse rounded-md bg-[#EBE5D8]" />
          ) : user ? (
            <div className="flex items-center gap-4">
              <Link
                href="/plans"
                className="border-r border-[#E5DFD2] pr-4 text-xs font-medium text-[#4A5565] transition-colors hover:text-[#0E2A47]"
              >
                Contact Credits:{" "}
                <span className="font-semibold text-[#2F7D32]">{credits}</span>
              </Link>
              <Link
                href="/my-profile"
                className="text-sm font-medium text-[#0E2A47] hover:text-[#C81E5A]"
              >
                {user.full_name.split(" ")[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A5565] transition-colors hover:border-[#0E2A47] hover:text-[#0E2A47]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-medium text-[#0E2A47] transition-colors hover:text-[#C81E5A]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E2A47] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#C81E5A]"
              >
                Create Free Profile
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5DFD2] bg-white text-[#0E2A47] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="animate-dropdown-in border-t border-[#E5DFD2] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col divide-y divide-[#E5DFD2]/70">
            {user && (
              <Link
                href="/browse"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between py-2 text-sm font-medium text-[#0E2A47]"
              >
                Discover Profiles
                <ArrowRight className="h-4 w-4 text-[#76808F]" />
              </Link>
            )}
            <Link
              href="/plans"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center justify-between py-2 text-sm font-medium text-[#0E2A47]"
            >
              Pricing
              <ArrowRight className="h-4 w-4 text-[#76808F]" />
            </Link>
            {user && (
              <Link
                href="/my-profile"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between py-2 text-sm font-medium text-[#0E2A47]"
              >
                My Matrimonial Profile
                <span className="text-xs font-semibold text-[#2F7D32]">
                  {credits} credits
                </span>
              </Link>
            )}
          </div>

          <div className="mt-4 border-t border-[#E5DFD2] pt-3">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E5DFD2] text-sm font-semibold text-[#0E2A47]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.full_name.split(" ")[0]})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#E5DFD2] text-sm font-semibold text-[#0E2A47]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-[#0E2A47] text-sm font-semibold text-white"
                >
                  Create Free Profile
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
