"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  gender: string;
  region: string;
  marital_status: string;
  approval_status?: string;
  id_verified?: boolean;
  is_active?: boolean;
  created_at: string;
}

export default function AdminMembersPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<MemberRow | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/members?page=${page}&limit=20`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setMembers(data.members || []);
      setTotal(data.total || 0);
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    Promise.resolve().then(loadMembers);
  }, [loadMembers]);

  async function handleAction(
    profileId: string,
    status: "approved" | "rejected" | "suspended"
  ) {
    const reason =
      status === "approved"
        ? ""
        : window.prompt(`Enter reason for ${status}:`) || "";
    const res = await fetch("/api/admin/approvals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, status, reason }),
    });
    if (res.ok) {
      setSelected(null);
      loadMembers();
    }
  }

  const filtered = members.filter((m) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      m.full_name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.region.toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell title={`Members (${total})`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#76808F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, region..."
            className="min-h-[40px] w-full rounded-lg border border-[#E5DFD2] bg-white py-2 pr-4 pl-10 text-xs outline-none focus:border-[#1E5B46]"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-[#E5DFD2] bg-white px-3 py-1.5 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-[#4A5565]">Page {page}</span>
          <button
            type="button"
            disabled={page * 20 >= total}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-[#E5DFD2] bg-white px-3 py-1.5 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No members found"
          description="Try adjusting your search query."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E5DFD2] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5DFD2] bg-[#FAF8F4] text-[11px] font-semibold tracking-wider text-[#76808F] uppercase">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">ID Check</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD2]">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1E5B46]">
                      {m.full_name}
                    </p>
                    <p className="text-[#76808F]">
                      {m.email} • {m.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[#4A5565]">
                    {m.gender} • {m.region}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      tone={
                        m.approval_status === "approved"
                          ? "emerald"
                          : m.approval_status === "rejected" ||
                            m.approval_status === "suspended"
                          ? "danger"
                          : "gold"
                      }
                    >
                      {m.approval_status || "pending"}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={m.id_verified ? "emerald" : "neutral"}>
                      {m.id_verified ? "Verified" : "Unverified"}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(m)}
                      className="rounded-md border border-[#E5DFD2] px-2.5 py-1 font-semibold text-[#1E5B46] hover:border-[#1E5B46]"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5DFD2] bg-white p-6 shadow-xl">
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              {selected.full_name}
            </h2>
            <p className="mt-1 text-xs text-[#4A5565]">
              {selected.email} • {selected.phone} • {selected.region}
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleAction(selected.id, "approved")}
                className="rounded-lg bg-[#1E5B46] py-2 text-xs font-semibold text-white"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => handleAction(selected.id, "rejected")}
                className="rounded-lg border border-red-300 bg-red-50 py-2 text-xs font-semibold text-red-700"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleAction(selected.id, "suspended")}
                className="rounded-lg border border-[#E5DFD2] py-2 text-xs font-semibold text-[#4A5565]"
              >
                Suspend
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-4 w-full text-center text-xs font-semibold text-[#76808F] hover:text-[#1E5B46]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
