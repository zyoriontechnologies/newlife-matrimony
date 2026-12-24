import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  ensureLocalDb,
  getCustomerCapacityStats,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/db";
import type {
  AuditLogRecord,
  IdVerificationRecord,
} from "@/lib/db-extended";
import type {
  PaymentRecord,
  ProfileRecord,
  SubscriptionRecord,
} from "@/lib/types";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const capacity = await getCustomerCapacityStats();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const [
      allProfiles,
      verifs,
      subs,
      pays,
      recentLogs,
    ] = await Promise.all([
      sb
        .from("profiles")
        .select("id, full_name, email, region, approval_status, created_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
      sb.from("id_verifications").select("id, status"),
      sb.from("subscriptions").select("id, status, expires_at"),
      sb.from("payments").select("id, amount_inr, status"),
      sb
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const profiles = allProfiles.data || [];
    const nowMs = Date.now();
    const subRows = subs.data || [];
    const payRows = pays.data || [];

    return NextResponse.json({
      ok: true,
      summary: {
        capacity,
        pendingApprovals: profiles.filter(
          (p) => p.approval_status === "pending"
        ).length,
        approvedProfiles: profiles.filter(
          (p) => p.approval_status === "approved"
        ).length,
        rejectedProfiles: profiles.filter(
          (p) => p.approval_status === "rejected"
        ).length,
        pendingVerifications: (verifs.data || []).filter(
          (v) => v.status === "pending"
        ).length,
        totalSubscriptions: subRows.length,
        activeSubscriptions: subRows.filter(
          (s) =>
            s.status === "active" && new Date(s.expires_at).getTime() > nowMs
        ).length,
        expiredSubscriptions: subRows.filter(
          (s) =>
            s.status === "expired" || new Date(s.expires_at).getTime() <= nowMs
        ).length,
        totalRevenueInr: payRows
          .filter((p) => p.status === "paid")
          .reduce((acc, p) => acc + (p.amount_inr || 0), 0),
        totalPayments: payRows.length,
        recentRegistrations: profiles.slice(0, 5),
        recentActivities: recentLogs.data || [],
      },
    });
  }

  const db = ensureLocalDb();
  const profiles = db.profiles as (ProfileRecord & {
    approval_status?: string;
  })[];
  const verifs = (db.id_verifications as IdVerificationRecord[]) || [];
  const subs = (db.subscriptions as SubscriptionRecord[]) || [];
  const pays = (db.payments as PaymentRecord[]) || [];
  const logs = (db.audit_logs as AuditLogRecord[]) || [];
  const nowMs = Date.now();

  return NextResponse.json({
    ok: true,
    summary: {
      capacity,
      pendingApprovals: profiles.filter(
        (p) => (p.approval_status || "pending") === "pending"
      ).length,
      approvedProfiles: profiles.filter(
        (p) => p.approval_status === "approved"
      ).length,
      rejectedProfiles: profiles.filter(
        (p) => p.approval_status === "rejected"
      ).length,
      pendingVerifications: verifs.filter((v) => v.status === "pending").length,
      totalSubscriptions: subs.length,
      activeSubscriptions: subs.filter(
        (s) => s.status === "active" && new Date(s.expires_at).getTime() > nowMs
      ).length,
      expiredSubscriptions: subs.filter(
        (s) =>
          s.status === "expired" || new Date(s.expires_at).getTime() <= nowMs
      ).length,
      totalRevenueInr: pays
        .filter((p) => p.status === "paid")
        .reduce((acc, p) => acc + p.amount_inr, 0),
      totalPayments: pays.length,
      recentRegistrations: profiles.slice(0, 5).map((p) => ({
        id: p.id,
        full_name: p.full_name,
        email: p.email,
        region: p.region,
        approval_status: p.approval_status || "pending",
        created_at: p.created_at,
      })),
      recentActivities: logs.slice(0, 10),
    },
  });
}
