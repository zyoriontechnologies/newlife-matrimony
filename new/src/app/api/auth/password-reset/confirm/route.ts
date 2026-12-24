import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import {
  ensureLocalDb,
  findProfileByIdentifier,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "@/lib/db";
import { verifyOtpToken } from "@/lib/db-extended";
import type { ProfileRecord } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { identifier, code, newPassword } = await request.json();
    if (!identifier || !code || !newPassword || String(newPassword).length < 6) {
      return NextResponse.json(
        { error: "Valid identifier, 6-digit code, and password (6+ chars) are required." },
        { status: 400 }
      );
    }

    const check = await verifyOtpToken(
      `reset:${String(identifier).trim().toLowerCase()}`,
      String(code)
    );
    if (!check.valid) {
      return NextResponse.json(
        { error: "Invalid or expired reset code." },
        { status: 401 }
      );
    }

    const profile = await findProfileByIdentifier(String(identifier));
    if (!profile) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const password_hash = await hashPassword(String(newPassword));
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      await sb
        .from("profiles")
        .update({ password_hash, updated_at: new Date().toISOString() })
        .eq("id", profile.id);
    } else {
      const db = ensureLocalDb();
      const target = (db.profiles as ProfileRecord[]).find(
        (p) => p.id === profile.id
      );
      if (target) {
        target.password_hash = password_hash;
        target.updated_at = new Date().toISOString();
        saveLocalDb(db);
      }
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You may now sign in.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
