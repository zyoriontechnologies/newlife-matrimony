import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { MAX_CUSTOMER_ACCOUNTS } from "@/lib/constants";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "@/lib/db";
import { recordAuditLog } from "@/lib/db-extended";

export interface PlatformSettings {
  siteName: string;
  tagline: string;
  maxCustomers: number;
  requireProfileApproval: boolean;
  requirePhotoModeration: boolean;
  supportEmail: string;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  siteName: "NewLife Matrimony",
  tagline: "Direct. Respectful. Transparent.",
  maxCustomers: MAX_CUSTOMER_ACCOUNTS,
  requireProfileApproval: true,
  requirePhotoModeration: true,
  supportEmail: "support@newlifematrimony.in",
};

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb.from("system_settings").select("*");
    const map = new Map((data || []).map((r) => [r.key, r.value]));
    return NextResponse.json({
      ok: true,
      settings: {
        ...DEFAULT_SETTINGS,
        requireProfileApproval:
          map.get("require_profile_approval") ??
          DEFAULT_SETTINGS.requireProfileApproval,
        requirePhotoModeration:
          map.get("require_photo_moderation") ??
          DEFAULT_SETTINGS.requirePhotoModeration,
      },
    });
  }

  const db = ensureLocalDb();
  const settings =
    (db.system_settings as PlatformSettings) || DEFAULT_SETTINGS;
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  // Basic Package enforces maximum 100 customer accounts
  const maxCustomers = Math.min(
    MAX_CUSTOMER_ACCOUNTS,
    Math.max(1, Number(body.maxCustomers || MAX_CUSTOMER_ACCOUNTS))
  );

  const nextSettings: PlatformSettings = {
    siteName: String(body.siteName || DEFAULT_SETTINGS.siteName),
    tagline: String(body.tagline || DEFAULT_SETTINGS.tagline),
    maxCustomers,
    requireProfileApproval: Boolean(body.requireProfileApproval),
    requirePhotoModeration: Boolean(body.requirePhotoModeration),
    supportEmail: String(body.supportEmail || DEFAULT_SETTINGS.supportEmail),
  };

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    await sb.from("system_settings").upsert([
      {
        key: "require_profile_approval",
        value: nextSettings.requireProfileApproval,
      },
      {
        key: "require_photo_moderation",
        value: nextSettings.requirePhotoModeration,
      },
    ]);
  } else {
    const db = ensureLocalDb();
    db.system_settings = nextSettings;
    saveLocalDb(db);
  }

  await recordAuditLog({
    actorRole: "admin",
    action: "settings_updated",
    entityType: "system_settings",
    metadata: nextSettings as unknown as Record<string, unknown>,
  });

  return NextResponse.json({ ok: true, settings: nextSettings });
}
