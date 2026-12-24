"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

interface ReportData {
  members: {
    id: string;
    full_name: string;
    email: string;
    region: string;
    approval_status?: string;
    created_at: string;
  }[];
  subscriptions: {
    id: string;
    user_id: string;
    plan_code: string;
    amount_inr: number;
    status: string;
    starts_at: string;
    expires_at: string;
  }[];
  payments: {
    id: string;
    user_id: string;
    plan_code: string;
    amount_inr: number;
    razorpay_order_id: string;
    status: string;
    created_at: string;
  }[];
}

export default function AdminReportsPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [data, setData] = useState<ReportData>({
    members: [],
    subscriptions: [],
    payments: [],
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/members?page=1&limit=100", { cache: "no-store" }).then(
        (r) => (r.ok ? r.json() : { members: [] })
      ),
      fetch("/api/admin/payments", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { subscriptions: [], payments: [] }
      ),
    ]).then(([mData, pData]) => {
      setData({
        members: mData.members || [],
        subscriptions: pData.subscriptions || [],
        payments: pData.payments || [],
      });
    });
  }, []);

  function inRange(iso: string) {
    const t = new Date(iso).getTime();
    if (fromDate && t < new Date(fromDate).getTime()) return false;
    if (toDate && t > new Date(toDate).getTime() + 86400000) return false;
    return true;
  }

  const filteredMembers = data.members.filter((m) => inRange(m.created_at));
  const filteredSubs = data.subscriptions.filter((s) => inRange(s.starts_at));
  const filteredPays = data.payments.filter((p) => inRange(p.created_at));

  function exportCsv(filename: string, rows: Record<string, unknown>[]) {
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell title="Administrative Reports">
      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-[#E5DFD2] bg-white p-5">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#76808F] uppercase">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="min-h-[38px] rounded-lg border border-[#E5DFD2] px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#76808F] uppercase">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="min-h-[38px] rounded-lg border border-[#E5DFD2] px-3 text-xs"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-[#E5DFD2] bg-white p-6">
          <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
            Registrations
          </h2>
          <p className="mt-1 text-2xl font-bold text-[#141E28]">
            {filteredMembers.length}
          </p>
          <button
            type="button"
            onClick={() =>
              exportCsv("registrations-report.csv", filteredMembers)
            }
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        <div className="rounded-xl border border-[#E5DFD2] bg-white p-6">
          <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
            Subscriptions
          </h2>
          <p className="mt-1 text-2xl font-bold text-[#141E28]">
            {filteredSubs.length}
          </p>
          <button
            type="button"
            onClick={() => exportCsv("subscriptions-report.csv", filteredSubs)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        <div className="rounded-xl border border-[#E5DFD2] bg-white p-6">
          <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
            Payments
          </h2>
          <p className="mt-1 text-2xl font-bold text-[#141E28]">
            ₹
            {filteredPays
              .filter((p) => p.status === "paid")
              .reduce((a, b) => a + b.amount_inr, 0)}
          </p>
          <button
            type="button"
            onClick={() => exportCsv("payments-report.csv", filteredPays)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>
    </AdminShell>
  );
}
