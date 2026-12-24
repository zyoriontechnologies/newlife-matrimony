import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "@/lib/db";
import { recordAuditLog } from "@/lib/db-extended";
import { sanitizeText } from "@/lib/security";
import type { ProfileRecord } from "@/lib/types";

interface PhotoModerationItem {
  id: string;
  profile_id: string;
  storage_path: string;
  moderation_status: "pending" | "approved" | "rejected";
  moderation_note: string;
  moderated_at: string | null;
  created_at: string;
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("profile_photos")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    return NextResponse.json({ ok: true, photos: data || [] });
  }

  const db = ensureLocalDb();
  const photos = (db.profile_photos as PhotoModerationItem[]) || [];
  // Include any profile photo_urls not yet in moderation queue
  const profiles = db.profiles as ProfileRecord[];
  const seeded = [...photos];
  for (const p of profiles) {
    if (
      p.photo_url &&
      !seeded.some(
        (ph) => ph.profile_id === p.id && ph.storage_path === p.photo_url
      )
    ) {
      seeded.push({
        id: `ph_${p.id}`,
        profile_id: p.id,
        storage_path: p.photo_url,
        moderation_status: "pending",
        moderation_note: "",
        moderated_at: null,
        created_at: p.created_at,
      });
    }
  }
  return NextResponse.json({ ok: true, photos: seeded });
}

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { photoId, status, note } = await request.json();
  if (!photoId || (status !== "approved" && status !== "rejected")) {
    return NextResponse.json(
      { error: "Valid photoId and status are required." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const cleanNote = sanitizeText(note, 300);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("profile_photos")
      .update({
        moderation_status: status,
        moderation_note: cleanNote,
        moderated_at: now,
      })
      .eq("id", photoId)
      .select("*")
      .maybeSingle();

    await recordAuditLog({
      actorRole: "admin",
      action: `photo_${status}`,
      entityType: "profile_photo",
      entityId: photoId,
      metadata: { note: cleanNote },
    });
    return NextResponse.json({ ok: true, photo: data });
  }

  const db = ensureLocalDb();
  if (!Array.isArray(db.profile_photos)) db.profile_photos = [];
  const list = db.profile_photos as PhotoModerationItem[];
  let item = list.find((p) => p.id === photoId);
  if (!item && String(photoId).startsWith("ph_")) {
    const profileId = String(photoId).slice(3);
    const prof = (db.profiles as ProfileRecord[]).find(
      (p) => p.id === profileId
    );
    if (prof) {
      item = {
        id: photoId,
        profile_id: prof.id,
        storage_path: prof.photo_url,
        moderation_status: status,
        moderation_note: cleanNote,
        moderated_at: now,
        created_at: prof.created_at,
      };
      list.unshift(item);
    }
  } else if (item) {
    item.moderation_status = status;
    item.moderation_note = cleanNote;
    item.moderated_at = now;
  }

  saveLocalDb(db);
  await recordAuditLog({
    actorRole: "admin",
    action: `photo_${status}`,
    entityType: "profile_photo",
    entityId: photoId,
    metadata: { note: cleanNote },
  });
  return NextResponse.json({ ok: true, photo: item });
}
