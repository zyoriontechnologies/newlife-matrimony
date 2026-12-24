"use client";

import { AlertCircle, KeyRound, Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid administrator credentials.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-9">
        <div className="border-b border-[#E5DFD2] pb-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E5B46]/10 text-[#1E5B46]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-3 text-3xl font-semibold text-[#1E5B46]">
            Administrator Sign In
          </h1>
          <p className="mt-1 text-xs text-[#76808F]">
            Restricted to the single designated platform administrator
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
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@newlifematrimony.in"
                className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#1E5B46]"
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
                placeholder="Enter administrator password"
                className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#1E5B46]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1E5B46] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164434] disabled:opacity-60"
          >
            {loading ? "Authenticating..." : "Sign In to Admin Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
