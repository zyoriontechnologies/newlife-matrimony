"use client";

import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogIn,
  Mail,
  Smartphone,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthMode = "password" | "otp" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  async function handleSendOtp() {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const endpoint =
        mode === "forgot"
          ? "/api/auth/password-reset/request"
          : "/api/auth/otp/send";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send verification code.");
      } else {
        setOtpSent(true);
        setSuccess(data.message || "Verification code sent.");
      }
    } catch {
      setError("Network error while sending code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtpLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error.");
      setLoading(false);
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, code: otpCode, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
      } else {
        setSuccess(data.message || "Password updated. Please sign in.");
        setMode("password");
        setOtpSent(false);
        setOtpCode("");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-4 pl-10 text-sm text-[#141E28] outline-none transition-colors focus:border-[#1E5B46] focus:ring-2 focus:ring-[#1E5B46]/10";

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="animate-fade-up rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-9">
        <div className="border-b border-[#E5DFD2] pb-5 text-center">
          <img
            src="/logo.jpg"
            alt="NewLife Matrimony"
            className="mx-auto h-12 w-12 object-contain"
          />
          <h1 className="font-display mt-3 text-3xl font-semibold text-[#1E5B46]">
            {mode === "forgot" ? "Account Recovery" : "Member Sign In"}
          </h1>
          <p className="mt-1 text-xs text-[#76808F]">
            Sign in with your Email Address or Phone Number
          </p>
        </div>

        {mode !== "forgot" && (
          <div className="mt-5 grid grid-cols-2 rounded-lg border border-[#E5DFD2] bg-[#FAF8F4] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("password");
                setError("");
                setSuccess("");
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                mode === "password"
                  ? "bg-white text-[#1E5B46] shadow-xs"
                  : "text-[#4A5565]"
              }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("otp");
                setOtpSent(false);
                setError("");
                setSuccess("");
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                mode === "otp"
                  ? "bg-white text-[#1E5B46] shadow-xs"
                  : "text-[#4A5565]"
              }`}
            >
              OTP Login
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#1E5B46]/25 bg-[#1E5B46]/5 p-3 text-xs text-[#1E5B46]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {mode === "password" && (
          <form onSubmit={handlePasswordLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                Email Address or Phone Number
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9840112201"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setOtpSent(false);
                    setError("");
                    setSuccess("");
                  }}
                  className="text-xs font-semibold text-[#B5944B] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1E5B46] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164434] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        )}

        {mode === "otp" && (
          <form onSubmit={handleVerifyOtpLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                Email Address or Phone Number
              </label>
              <div className="relative">
                <Smartphone className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9840112201"
                  className={inputClass}
                />
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                  6-Digit Verification Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm tracking-widest text-[#141E28] outline-none focus:border-[#1E5B46]"
                />
              </div>
            )}

            {!otpSent ? (
              <button
                type="button"
                disabled={loading || !identifier.trim()}
                onClick={handleSendOtp}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1E5B46] py-2.5 text-sm font-semibold text-white hover:bg-[#164434] disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1E5B46] py-2.5 text-sm font-semibold text-white hover:bg-[#164434] disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Verify & Sign In"}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendOtp}
                  className="w-full py-1.5 text-xs font-semibold text-[#B5944B] hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            )}
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleConfirmReset} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                Registered Email or Phone
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {otpSent && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                    6-Digit Reset Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </>
            )}

            {!otpSent ? (
              <button
                type="button"
                disabled={loading || !identifier.trim()}
                onClick={handleSendOtp}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1E5B46] py-2.5 text-sm font-semibold text-white hover:bg-[#164434]"
              >
                {loading ? "Sending..." : "Send Recovery Code"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1E5B46] py-2.5 text-sm font-semibold text-white hover:bg-[#164434]"
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMode("password");
                setOtpSent(false);
                setError("");
              }}
              className="w-full text-center text-xs font-semibold text-[#4A5565] hover:text-[#1E5B46]"
            >
              Back to Password Login
            </button>
          </form>
        )}

        <p className="mt-6 border-t border-[#E5DFD2] pt-5 text-center text-xs text-[#4A5565]">
          New to NewLife Matrimony?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#1E5B46] hover:underline"
          >
            Create Free Profile
          </Link>
        </p>
      </div>
    </div>
  );
}
