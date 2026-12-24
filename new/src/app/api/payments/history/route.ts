import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/db";
import type { PaymentRecord, SubscriptionRecord } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const [subsRes, payRes] = await Promise.all([
      sb
        .from("subscriptions")
        .select("*")
        .eq("user_id", session.userId)
        .order("created_at", { ascending: false }),
      sb
        .from("payments")
        .select("*")
        .eq("user_id", session.userId)
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      ok: true,
      subscriptions: (subsRes.data as SubscriptionRecord[]) || [],
      payments: (payRes.data as PaymentRecord[]) || [],
    });
  }

  const db = ensureLocalDb();
  const subscriptions = (db.subscriptions as SubscriptionRecord[]).filter(
    (s) => s.user_id === session.userId
  );
  const payments = (db.payments as PaymentRecord[]).filter(
    (p) => p.user_id === session.userId
  );

  return NextResponse.json({
    ok: true,
    subscriptions,
    payments,
  });
}
