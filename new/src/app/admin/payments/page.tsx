"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PaymentRecord } from "@/lib/types";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/payments", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { payments: [] }))
      .then((d) => {
        setPayments(d.payments || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Payments Ledger">
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payment transactions yet"
          description="Verified gateway transactions will appear here automatically."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E5DFD2] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5DFD2] bg-[#FAF8F4] text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer ID</th>
                <th className="px-4 py-3">Plan &amp; Amount</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD2]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#1E5B46]">
                    {p.razorpay_order_id}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#4A5565]">
                    {p.user_id}
                  </td>
                  <td className="px-4 py-3 font-semibold uppercase">
                    {p.plan_code} • ₹{p.amount_inr}
                  </td>
                  <td className="px-4 py-3 text-[#4A5565]">
                    {new Date(p.created_at).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      tone={
                        p.status === "paid"
                          ? "emerald"
                          : p.status === "failed"
                          ? "danger"
                          : "gold"
                      }
                    >
                      {p.status}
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
