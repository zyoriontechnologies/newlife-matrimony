"use client";

import { AlertCircle, KeyRound, LogIn, Mail, Phone } from "lucide-react";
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
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <img
            src="/logo.jpg"
            alt="NewLife Matrimony"
            className="mx-auto h-16 w-16 rounded-2xl border border-slate-100 object-contain p-1"
          />
          <h1 className="mt-4 text-2xl font-bold text-[#0E2A47]">
            Member Login
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in with your Email ID or Phone Number
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Email ID or Phone Number
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9840112201"
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-[#E11D64] focus:ring-2 focus:ring-[#E11D64]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-[#E11D64] focus:ring-2 focus:ring-[#E11D64]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E11D64] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BE1250] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold text-[#0E2A47]">
            Quick Test Accounts (Local Demo)
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Click to auto-fill (Password: <code className="font-mono">Demo@123</code>)
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("karthik.rajan@example.com")}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-[#0E2A47]"
            >
              <Phone className="h-3 w-3 text-[#0E2A47]" />
              Male (Karthik)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("ananya.iyer@example.com")}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-[#E11D64]"
            >
              <Mail className="h-3 w-3 text-[#E11D64]" />
              Female (Ananya)
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to NewLife Matrimony?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#E11D64] hover:underline"
          >
            Register Free
          </Link>
        </p>
      </div>
    </div>
  );
}
