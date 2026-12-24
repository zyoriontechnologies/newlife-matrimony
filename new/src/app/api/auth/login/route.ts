import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { findProfileByIdentifier } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const { identifier, password } = await request.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email ID / Phone Number and Password are required." },
        { status: 400 }
      );
    }

    const profile = await findProfileByIdentifier(String(identifier));
    if (!profile) {
      return NextResponse.json(
        { error: "Invalid credentials. Please check your Email/Phone and Password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(String(password), profile.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials. Please check your Email/Phone and Password." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: profile.id,
      gender: profile.gender,
    });

    const res = NextResponse.json({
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
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
