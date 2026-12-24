import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getSession } from "@/lib/auth";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
  updateProfile,
} from "@/lib/db";
import { recordAuditLog } from "@/lib/db-extended";
import type { ProfileRecord } from "@/lib/types";

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = await updateProfile(session.userId, {
      full_name: body.full_name,
      marital_status: body.marital_status,
      region: body.region,
      religion: body.religion,
      caste: body.caste,
      subcaste: body.subcaste,
      education: body.education,
      occupation: body.occupation,
      description: body.description,
      whatsapp: body.whatsapp,
      photo_url: body.photo_url,
      height: body.height,
      mother_tongue: body.mother_tongue,
      income: body.income,
      location: body.location,
      employment_type: body.employment_type,
      family_details: body.family_details,
      partner_preferences: body.partner_preferences,
      photos: Array.isArray(body.photos) ? body.photos.slice(0, 5) : undefined,
    } as Record<string, unknown>);

    if (!updated) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    const { password_hash: _, ...safe } = updated;
    void _;
    return NextResponse.json({ profile: safe });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    await sb
      .from("profiles")
      .update({
        is_active: false,
        deleted_at: now,
        updated_at: now,
      })
      .eq("id", session.userId);
  } else {
    const db = ensureLocalDb();
    const target = (db.profiles as ProfileRecord[]).find(
      (p) => p.id === session.userId
    ) as (ProfileRecord & { is_active?: boolean; deleted_at?: string | null }) | undefined;
    if (target) {
      target.is_active = false;
      target.deleted_at = now;
      target.updated_at = now;
      saveLocalDb(db);
    }
  }

  await recordAuditLog({
    actorRole: "customer",
    actorId: session.userId,
    action: "account_deactivated_deleted",
    entityType: "profile",
    entityId: session.userId,
  });

  const res = NextResponse.json({
    ok: true,
    message: "Your account has been deactivated and scheduled for deletion.",
  });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
