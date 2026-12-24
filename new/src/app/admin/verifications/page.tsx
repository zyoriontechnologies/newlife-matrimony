"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface VerifItem {
  id: string;
  profile_id: string;
  document_type: string;
  status: "pending" | "approved" | "rejected";
  reviewer_note: string;
  created_at: string;
}

export default function AdminVerificationsPage() {
  const [items, setItems] = useState<VerifItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/verifications", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setItems(data.verifications || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  async function review(verificationId: string, status: "approved" | "rejected") {
    const note =
      status === "rejected"
        ? window.prompt("Enter rejection reason:") || ""
        : "";
    await fetch("/api/admin/verifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationId, status, note }),
    });
    load();
  }

  return (
    <AdminShell title="ID Verification">
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No identity verification requests"
          description="Identity documents submitted privately by members will appear here for review."
        />
      ) : (
        <div className="divide-y divide-[#E5DFD2] rounded-xl border border-[#E5DFD2] bg-white">
          {items.map((v) => (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs"
            >
              <div>
                <p className="font-semibold text-[#1E5B46] uppercase">
                  {v.document_type}
                </p>
                <p className="text-[#76808F]">
                  Profile: {v.profile_id} •{" "}
                  {new Date(v.created_at).toLocaleDateString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge
                  tone={
                    v.status === "approved"
                      ? "emerald"
                      : v.status === "rejected"
                      ? "danger"
                      : "gold"
                  }
                >
                  {v.status}
                </StatusBadge>
                {v.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => review(v.id, "approved")}
                      className="rounded bg-[#1E5B46] px-3 py-1.5 font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => review(v.id, "rejected")}
                      className="rounded border border-red-300 px-3 py-1.5 font-semibold text-red-700"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
