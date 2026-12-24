"use client";

import {
  CheckSquare,
  CreditCard,
  FileBarChart2,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/approvals", label: "Profile Approvals", icon: CheckSquare },
  { href: "/admin/photos", label: "Photo Moderation", icon: ImageIcon },
  { href: "/admin/verifications", label: "ID Verification", icon: ShieldCheck },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart2 },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) {
          router.push("/admin/login");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.admin) {
          setAdminEmail(d.admin.email);
        }
        setChecking(false);
      })
      .catch(() => {
        router.push("/admin/login");
      });
  }, [router]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  if (checking || !adminEmail) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
      {/* Mobile Header */}
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#E5DFD2] bg-white px-4 py-3 lg:hidden">
        <span className="font-display text-xl font-semibold text-[#1E5B46]">
          Admin • {title}
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-[#E5DFD2] p-2 text-[#1E5B46]"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } mb-6 w-full shrink-0 lg:mb-0 lg:block lg:w-60`}
      >
        <div className="rounded-xl border border-[#E5DFD2] bg-white p-4">
          <div className="border-b border-[#E5DFD2] pb-3">
            <p className="text-[10px] font-semibold tracking-widest text-[#B5944B] uppercase">
              Single Administrator
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-[#1E5B46]">
              {adminEmail}
            </p>
          </div>

          <nav className="mt-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#1E5B46] text-white"
                      : "text-[#4A5565] hover:bg-[#FAF8F4] hover:text-[#1E5B46]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#E5DFD2] pt-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        <div className="mb-6 hidden border-b border-[#E5DFD2] pb-4 lg:block">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
            Administration Console
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
            {title}
          </h1>
        </div>
        {children}
      </div>
    </div>
  );
}
