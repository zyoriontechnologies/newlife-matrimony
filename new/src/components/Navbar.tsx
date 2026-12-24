"use client";

import { ArrowRight, Bell, ChevronDown, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface NavUser {
  id: string;
  full_name: string;
  gender: string;
}

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  created_at: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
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
        if (data.user) {
          fetch("/api/reports", { cache: "no-store" })
            .then((nr) => (nr.ok ? nr.json() : { notifications: [] }))
            .then((nd) => {
              if (active) setNotifications(nd.notifications || []);
            })
            .catch(() => {});
        }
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
    setAccountOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLinkClass = (href: string) =>
    `relative py-5 text-sm font-medium transition-colors ${
      pathname === href
        ? "text-[#1E5B46] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#B5944B]"
        : "text-[#4A5565] hover:text-[#1E5B46]"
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
            <span className="font-display text-xl font-semibold tracking-tight text-[#1E5B46]">
              New<span className="text-[#B5944B]">Life</span> Matrimony
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-[#76808F] uppercase">
              Direct. Respectful. Transparent.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {user ? (
            <>
              <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                Dashboard
              </Link>
              <Link href="/browse" className={navLinkClass("/browse")}>
                Discover Profiles
              </Link>
              <Link href="/matches" className={navLinkClass("/matches")}>
                Matches
              </Link>
              <Link href="/interests" className={navLinkClass("/interests")}>
                Interests
              </Link>
              <Link href="/shortlists" className={navLinkClass("/shortlists")}>
                Shortlists
              </Link>
              <Link href="/messages" className={navLinkClass("/messages")}>
                Messages
              </Link>
              <Link href="/plans" className={navLinkClass("/plans")}>
                Pricing
              </Link>
            </>
          ) : (
            <>
              <Link href="/about" className={navLinkClass("/about")}>
                About
              </Link>
              <Link
                href="/how-it-works"
                className={navLinkClass("/how-it-works")}
              >
                How It Works
              </Link>
              <Link href="/plans" className={navLinkClass("/plans")}>
                Pricing
              </Link>
              <Link href="/contact" className={navLinkClass("/contact")}>
                Contact
              </Link>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <div className="h-8 w-32 animate-pulse rounded-md bg-[#EBE5D8]" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/plans"
                className="border-r border-[#E5DFD2] pr-3 text-xs font-medium text-[#4A5565] hover:text-[#1E5B46]"
              >
                Credits:{" "}
                <span className="font-semibold text-[#1E5B46]">{credits}</span>
              </Link>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setAccountOpen(false);
                  }}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DFD2] bg-white text-[#4A5565] hover:border-[#1E5B46] hover:text-[#1E5B46]"
                >
                  <Bell className="h-4 w-4" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#B5944B]" />
                  )}
                </button>
                {notifOpen && (
                  <div className="animate-dropdown-in absolute right-0 z-50 mt-2 w-72 rounded-xl border border-[#E5DFD2] bg-white p-3 shadow-lg">
                    <p className="border-b border-[#E5DFD2] pb-2 text-xs font-semibold text-[#1E5B46] uppercase">
                      Notifications
                    </p>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#76808F]">
                        No new notifications.
                      </p>
                    ) : (
                      <ul className="max-h-60 divide-y divide-[#E5DFD2] overflow-y-auto">
                        {notifications.slice(0, 5).map((n) => (
                          <li key={n.id} className="py-2.5 text-xs">
                            <p className="font-semibold text-[#1E5B46]">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-[#4A5565]">{n.body}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Account Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5DFD2] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
                >
                  <span>{user.full_name.split(" ")[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {accountOpen && (
                  <div className="animate-dropdown-in absolute right-0 z-50 mt-2 w-52 rounded-xl border border-[#E5DFD2] bg-white p-1.5 shadow-lg">
                    <Link
                      href="/my-profile"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-[#141E28] hover:bg-[#FAF8F4] hover:text-[#1E5B46]"
                    >
                      My Matrimonial Profile
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-medium text-[#141E28] hover:bg-[#FAF8F4] hover:text-[#1E5B46]"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-medium text-[#1E5B46] hover:text-[#B5944B]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E5B46] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#164434]"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5DFD2] bg-white text-[#1E5B46] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="animate-dropdown-in border-t border-[#E5DFD2] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col divide-y divide-[#E5DFD2]/70">
            {user ? (
              <>
                {[
                  ["/dashboard", "Dashboard"],
                  ["/browse", "Discover Profiles"],
                  ["/matches", "Matches"],
                  ["/interests", "Interests"],
                  ["/shortlists", "Shortlists"],
                  ["/messages", "Messages"],
                  ["/my-profile", "My Matrimonial Profile"],
                  ["/plans", "Pricing"],
                ].map(([href, label]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-between py-2 text-sm font-medium text-[#1E5B46]"
                  >
                    {label}
                    <ArrowRight className="h-4 w-4 text-[#76808F]" />
                  </Link>
                ))}
              </>
            ) : (
              <>
                {[
                  ["/about", "About"],
                  ["/how-it-works", "How It Works"],
                  ["/plans", "Pricing"],
                  ["/contact", "Contact"],
                ].map(([href, label]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-between py-2 text-sm font-medium text-[#1E5B46]"
                  >
                    {label}
                    <ArrowRight className="h-4 w-4 text-[#76808F]" />
                  </Link>
                ))}
              </>
            )}
          </div>

          <div className="mt-4 border-t border-[#E5DFD2] pt-3">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E5DFD2] text-sm font-semibold text-[#1E5B46]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.full_name.split(" ")[0]})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#E5DFD2] text-sm font-semibold text-[#1E5B46]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-[#1E5B46] text-sm font-semibold text-white"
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
