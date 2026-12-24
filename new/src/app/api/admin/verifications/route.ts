import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "@/lib/db";
import {
  createNotification,
  recordAuditLog,
  type IdVerificationRecord,
} from "@/lib/db-extended";
import { sanitizeText } from "@/lib/security";
import type { ProfileRecord } from "@/lib/types";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("id_verifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    return NextResponse.json({ ok: true, verifications: data || [] });
  }

  const db = ensureLocalDb();
  const verifications =
    (db.id_verifications as IdVerificationRecord[]) || [];
  return NextResponse.json({ ok: true, verifications });
}

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { verificationId, status, note } = await request.json();
  if (!verificationId || (status !== "approved" && status !== "rejected")) {
    return NextResponse.json(
      { error: "Valid verificationId and status are required." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const cleanNote = sanitizeText(note, 300);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("id_verifications")
      .update({
        status,
        reviewer_note: cleanNote,
        reviewed_at: now,
      })
      .eq("id", verificationId)
      .select("*")
      .maybeSingle();

    if (data) {
      await sb
        .from("profiles")
        .update({ id_verified: status === "approved" })
        .eq("id", data.profile_id);

      await createNotification({
        userId: data.profile_id,
        type: "id_verification",
        title:
          status === "approved"
            ? "Identity Verification Approved"
            : "Identity Verification Rejected",
        body:
          status === "approved"
            ? "Your identity document has been verified."
            : cleanNote || "Please re-submit a clear identity document.",
      });
    }

    await recordAuditLog({
      actorRole: "admin",
      action: `id_verification_${status}`,
      entityType: "id_verification",
      entityId: verificationId,
      metadata: { note: cleanNote },
    });

    return NextResponse.json({ ok: true, verification: data });
  }

  const db = ensureLocalDb();
  if (!Array.isArray(db.id_verifications)) db.id_verifications = [];
  const item = (db.id_verifications as IdVerificationRecord[]).find(
    (v) => v.id === verificationId
  );
  if (!item) {
    return NextResponse.json(
      { error: "Verification request not found." },
      { status: 404 }
    );
  }

  item.status = status;
  item.reviewer_note = cleanNote;
  item.reviewed_at = now;

  const prof = (db.profiles as (ProfileRecord & { id_verified?: boolean })[]).find(
    (p) => p.id === item.profile_id
  );
  if (prof) {
    prof.id_verified = status === "approved";
  }

  saveLocalDb(db);
  await createNotification({
    userId: item.profile_id,
    type: "id_verification",
    title:
      status === "approved"
        ? "Identity Verification Approved"
        : "Identity Verification Rejected",
    body:
      status === "approved"
        ? "Your identity document has been verified."
        : cleanNote || "Please re-submit a clear identity document.",
  });
  await recordAuditLog({
    actorRole: "admin",
    action: `id_verification_${status}`,
    entityType: "id_verification",
    entityId: verificationId,
    metadata: { note: cleanNote },
  });

  return NextResponse.json({ ok: true, verification: item });
}
