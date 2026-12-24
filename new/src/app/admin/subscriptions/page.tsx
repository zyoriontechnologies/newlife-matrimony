"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { SubscriptionRecord } from "@/lib/types";

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/payments", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { subscriptions: [] }))
      .then((d) => {
        setSubscriptions(d.subscriptions || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Subscriptions">
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : subscriptions.length === 0 ? (
        <EmptyState
          title="No subscriptions yet"
          description="Customer membership credit packs will appear here once purchased."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E5DFD2] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5DFD2] bg-[#FAF8F4] text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              <tr>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Customer ID</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Start / Expiry</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD2]">
              {subscriptions.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold text-[#1E5B46] uppercase">
                    {s.plan_code} (₹{s.amount_inr})
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#4A5565]">
                    {s.user_id}
                  </td>
                  <td className="px-4 py-3">
                    {s.remaining_credits} / {s.total_credits}
                  </td>
                  <td className="px-4 py-3 text-[#4A5565]">
                    {new Date(s.starts_at).toLocaleDateString("en-IN")} —{" "}
                    {new Date(s.expires_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      tone={s.status === "active" ? "emerald" : "gold"}
                    >
                      {s.status}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
