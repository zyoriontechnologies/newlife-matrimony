import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "@/lib/db";
import { recordAuditLog } from "@/lib/db-extended";
import type { SubscriptionRecord } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { action } = await request.json();
  if (action !== "cancel") {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("subscriptions")
      .update({ status: "cancelled" })
      .eq("id", id)
      .eq("user_id", session.userId)
      .eq("status", "active")
      .select("*")
      .maybeSingle();

    if (!data) {
      return NextResponse.json(
        { error: "Active subscription not found." },
        { status: 404 }
      );
    }
    await recordAuditLog({
      actorRole: "customer",
      actorId: session.userId,
      action: "subscription_cancelled",
      entityType: "subscription",
      entityId: id,
    });
    return NextResponse.json({ ok: true, subscription: data });
  }

  const db = ensureLocalDb();
  const sub = (db.subscriptions as SubscriptionRecord[]).find(
    (s) =>
      s.id === id &&
      s.user_id === session.userId &&
      s.status === "active"
  );
  if (!sub) {
    return NextResponse.json(
      { error: "Active subscription not found." },
      { status: 404 }
    );
  }
  (sub as { status: string }).status = "cancelled";
  saveLocalDb(db);
  await recordAuditLog({
    actorRole: "customer",
    actorId: session.userId,
    action: "subscription_cancelled",
    entityType: "subscription",
    entityId: id,
  });
  return NextResponse.json({ ok: true, subscription: sub });
}
