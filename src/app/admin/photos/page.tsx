"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface PhotoItem {
  id: string;
  profile_id: string;
  storage_path: string;
  moderation_status: "pending" | "approved" | "rejected";
  moderation_note: string;
}

export default function AdminPhotosPage() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/photos", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setPhotos(data.photos || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  async function moderate(photoId: string, status: "approved" | "rejected") {
    const note =
      status === "rejected"
        ? window.prompt("Enter photo rejection reason:") || ""
        : "";
    await fetch("/api/admin/photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId, status, note }),
    });
    load();
  }

  return (
    <AdminShell title="Photo Moderation">
      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      ) : photos.length === 0 ? (
        <EmptyState
          title="No photographs pending moderation"
          description="Customer uploaded photographs will appear here for review."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((ph) => (
            <div
              key={ph.id}
              className="overflow-hidden rounded-xl border border-[#E5DFD2] bg-white p-4"
            >
              <img
                src={ph.storage_path}
                alt="Customer upload"
                loading="lazy"
                className="h-48 w-full rounded-lg object-cover"
              />
              <div className="mt-3 flex items-center justify-between">
                <StatusBadge
                  tone={
                    ph.moderation_status === "approved"
                      ? "emerald"
                      : ph.moderation_status === "rejected"
                      ? "danger"
                      : "gold"
                  }
                >
                  {ph.moderation_status}
                </StatusBadge>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => moderate(ph.id, "approved")}
                    className="rounded bg-[#1E5B46] px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => moderate(ph.id, "rejected")}
                    className="rounded border border-red-300 px-2.5 py-1 text-xs font-semibold text-red-700"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
