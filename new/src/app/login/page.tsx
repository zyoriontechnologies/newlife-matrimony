"use client";

import { AlertCircle, KeyRound, LogIn, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        setLoading(false);
        return;
      }
      router.push("/browse");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  function fillDemo(id: string) {
    setIdentifier(id);
    setPassword("Demo@123");
    setError("");
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-9">
        <div className="border-b border-[#E5DFD2] pb-5 text-center">
          <img
            src="/logo.jpg"
            alt="NewLife Matrimony"
            className="mx-auto h-12 w-12 object-contain"
          />
          <h1 className="font-display mt-3 text-3xl font-semibold text-[#0E2A47]">
            Member Sign In
          </h1>
          <p className="mt-1 text-xs text-[#76808F]">
            Access your matches using Email ID or Phone Number
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
              Email ID or Phone Number
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9840112201"
                className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-4 pl-10 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-4 pl-10 text-sm text-[#141E28] outline-none transition-colors focus:border-[#0E2A47] focus:ring-2 focus:ring-[#0E2A47]/10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0E2A47] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E5A] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E5DFD2] pt-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
            Sample Member Access (Password: Demo@123)
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo("karthik.rajan@example.com")}
              className="min-h-[38px] rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] px-3 text-xs font-medium text-[#0E2A47] transition-colors hover:border-[#0E2A47]"
            >
              Male (Karthik)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("ananya.iyer@example.com")}
              className="min-h-[38px] rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] px-3 text-xs font-medium text-[#C81E5A] transition-colors hover:border-[#C81E5A]"
            >
              Female (Ananya)
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#4A5565]">
          New to NewLife Matrimony?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#C81E5A] hover:underline"
          >
            Create Free Profile
          </Link>
        </p>
      </div>
    </div>
  );
}
