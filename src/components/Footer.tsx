"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const APP_ROUTES = [
  "/dashboard",
  "/browse",
  "/matches",
  "/interests",
  "/shortlists",
  "/messages",
  "/my-profile",
  "/profiles",
  "/admin",
];

export function Footer() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active) setIsLoggedIn(Boolean(d.user));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  if (
    isLoggedIn ||
    APP_ROUTES.some((prefix) => pathname?.startsWith(prefix))
  ) {
    return null;
  }

  return (
    <footer className="mt-auto border-t border-[#E5DFD2] bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt="NewLife Matrimony"
                className="h-7 w-7 rounded border border-[#E5DFD2] bg-white object-contain p-0.5"
              />
              <span className="font-display text-lg font-semibold text-[#1E5B46]">
                New<span className="text-[#B5944B]">Life</span> Matrimony
              </span>
            </div>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#4A5565]">
              Direct. Respectful. Transparent. A focused matrimonial service
              serving individuals and families across South and North India.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-[#1E5B46] uppercase">
              Platform
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#4A5565]">
              <li>
                <Link href="/about" className="hover:text-[#1E5B46]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#1E5B46]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/plans" className="hover:text-[#1E5B46]">
                  Membership Plans
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#1E5B46]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-[#1E5B46] uppercase">
              Policies &amp; Access
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#4A5565]">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#1E5B46]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#1E5B46]">
                  Terms and Conditions
                </Link>
              </li>
              <li>21+ Men / 18+ Women Eligibility</li>
              <li>30-Day Contact Access per Unlock</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[#E5DFD2] pt-5 text-[11px] text-[#76808F] sm:flex-row sm:items-center">
          <span>NewLife Matrimony • South &amp; North India</span>
          <span>Secure Online Payments • Private Identity Verification</span>
        </div>
      </div>
    </footer>
  );
}
