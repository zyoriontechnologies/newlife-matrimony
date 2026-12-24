"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface DashboardSummary {
  capacity: {
    current: number;
    max: number;
    remaining: number;
    isFull: boolean;
  };
  pendingApprovals: number;
  approvedProfiles: number;
  rejectedProfiles: number;
  pendingVerifications: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  totalRevenueInr: number;
  totalPayments: number;
  recentRegistrations: {
    id: string;
    full_name: string;
    email: string;
    region: string;
    approval_status: string;
    created_at: string;
  }[];
  recentActivities: {
    id: string;
    action: string;
    entity_type: string;
    created_at: string;
  }[];
}

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.summary) setSummary(d.summary);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Dashboard">
      {loading || !summary ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : (
        <div className="space-y-8">
          {/* Live Metrics (2x2 on mobile, 4-col on desktop) */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5DFD2] bg-white p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                Customer Capacity
              </p>
              <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
                {summary.capacity.current} / {summary.capacity.max}
              </p>
              <p className="mt-1 text-xs text-[#4A5565]">
                {summary.capacity.remaining} slots remaining
              </p>
            </div>

            <div className="rounded-xl border border-[#E5DFD2] bg-white p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                Profile Approvals
              </p>
              <p className="font-display mt-1 text-3xl font-semibold text-[#B5944B]">
                {summary.pendingApprovals} Pending
              </p>
              <p className="mt-1 text-xs text-[#4A5565]">
                {summary.approvedProfiles} approved • {summary.rejectedProfiles}{" "}
                rejected
              </p>
            </div>

            <div className="rounded-xl border border-[#E5DFD2] bg-white p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                Subscriptions
              </p>
              <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
                {summary.activeSubscriptions} Active
              </p>
              <p className="mt-1 text-xs text-[#4A5565]">
                {summary.totalSubscriptions} total •{" "}
                {summary.expiredSubscriptions} expired
              </p>
            </div>

            <div className="rounded-xl border border-[#E5DFD2] bg-white p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
                Payments &amp; Revenue
              </p>
              <p className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
                ₹{summary.totalRevenueInr}
              </p>
              <p className="mt-1 text-xs text-[#4A5565]">
                {summary.totalPayments} transactions •{" "}
                {summary.pendingVerifications} ID checks pending
              </p>
            </div>
          </div>

          {/* Recent Registrations & Audit Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
                Recent Registrations
              </h2>
              <div className="mt-4 divide-y divide-[#E5DFD2]">
                {summary.recentRegistrations.length === 0 ? (
                  <p className="py-4 text-xs text-[#76808F]">
                    No registrations yet.
                  </p>
                ) : (
                  summary.recentRegistrations.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#1E5B46]">
                          {r.full_name}
                        </p>
                        <p className="text-[#76808F]">
                          {r.email} • {r.region}
                        </p>
                      </div>
                      <StatusBadge
                        tone={
                          r.approval_status === "approved"
                            ? "emerald"
                            : r.approval_status === "rejected"
                            ? "danger"
                            : "gold"
                        }
                      >
                        {r.approval_status}
                      </StatusBadge>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
                Recent Platform Activity
              </h2>
              <div className="mt-4 divide-y divide-[#E5DFD2]">
                {summary.recentActivities.length === 0 ? (
                  <p className="py-4 text-xs text-[#76808F]">
                    No recorded administrative activities yet.
                  </p>
                ) : (
                  summary.recentActivities.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <span className="font-medium text-[#141E28]">
                        {a.action} ({a.entity_type})
                      </span>
                      <span className="text-[#76808F]">
                        {new Date(a.created_at).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
