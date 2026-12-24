"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  gender: string;
  region: string;
  marital_status: string;
  approval_status?: string;
}

export default function AdminApprovalsPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/members?page=1&limit=100", {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setMembers(
        (data.members || []).filter(
          (m: MemberRow) => (m.approval_status || "pending") === "pending"
        )
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  async function decide(profileId: string, status: "approved" | "rejected") {
    const reason =
      status === "rejected"
        ? window.prompt("Enter rejection reason:") || ""
        : "";
    await fetch("/api/admin/approvals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, status, reason }),
    });
    load();
  }

  return (
    <AdminShell title="Profile Approvals">
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : members.length === 0 ? (
        <EmptyState
          title="No pending profile approvals"
          description="All submitted customer profiles have been reviewed."
        />
      ) : (
        <div className="divide-y divide-[#E5DFD2] rounded-xl border border-[#E5DFD2] bg-white">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
            >
              <div>
                <p className="font-display text-xl font-semibold text-[#1E5B46]">
                  {m.full_name}
                </p>
                <p className="text-xs text-[#4A5565]">
                  {m.gender} • {m.marital_status} • {m.region} • {m.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone="gold">Pending</StatusBadge>
                <button
                  type="button"
                  onClick={() => decide(m.id, "approved")}
                  className="rounded-lg bg-[#1E5B46] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => decide(m.id, "rejected")}
                  className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
