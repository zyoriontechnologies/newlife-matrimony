import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { findProfileByIdentifier } from "@/lib/db";
import { verifyOtpToken } from "@/lib/db-extended";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`otp_verify:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const { identifier, code } = await request.json();
    if (!identifier || !code) {
      return NextResponse.json(
        { error: "Identifier and 6-digit OTP code are required." },
        { status: 400 }
      );
    }

    const result = await verifyOtpToken(String(identifier), String(code));
    if (!result.valid) {
      const msg =
        result.reason === "OTP_EXPIRED"
          ? "Verification code has expired. Please request a new one."
          : result.reason === "OTP_MAX_ATTEMPTS"
          ? "Maximum verification attempts exceeded. Request a new code."
          : "Invalid verification code.";
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    const profile = await findProfileByIdentifier(String(identifier));
    if (!profile) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const token = await signSessionToken({
      userId: profile.id,
      gender: profile.gender,
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: profile.id,
        full_name: profile.full_name,
        gender: profile.gender,
        email: profile.email,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "OTP verification failed." },
      { status: 500 }
    );
  }
}
