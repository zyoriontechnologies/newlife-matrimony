import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  signAdminSessionToken,
  verifySingleAdminCredentials,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/db-extended";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin_login:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many administrator login attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Administrator email and password are required." },
        { status: 400 }
      );
    }

    const result = await verifySingleAdminCredentials(
      String(email),
      String(password)
    );

    if (!result.configured) {
      return NextResponse.json(
        { error: "Administrator credentials are not configured on server." },
        { status: 503 }
      );
    }

    if (!result.valid || !result.adminEmail) {
      await recordAuditLog({
        actorRole: "system",
        action: "admin_login_failed",
        entityType: "admin_account",
        metadata: { ip },
      });
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const token = await signAdminSessionToken(result.adminEmail);
    await recordAuditLog({
      actorRole: "admin",
      action: "admin_login_success",
      entityType: "admin_account",
      metadata: { ip },
    });

    const res = NextResponse.json({
      ok: true,
      admin: { email: result.adminEmail, role: "admin" },
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Administrator authentication failed." },
      { status: 500 }
    );
  }
}
