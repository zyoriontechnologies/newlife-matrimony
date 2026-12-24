"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface InterestItem {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: "pending" | "accepted" | "declined";
  note: string;
  created_at: string;
}

export default function InterestsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [items, setItems] = useState<InterestItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const me = await meRes.json();
    if (!me.user) {
      router.push("/login");
      return;
    }
    setUserId(me.user.id);
    const res = await fetch("/api/interests", { cache: "no-store" });
    const data = await res.json();
    setItems(data.interests || []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  async function respond(id: string, status: "accepted" | "declined") {
    await fetch(`/api/interests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function withdraw(id: string) {
    await fetch(`/api/interests/${id}`, { method: "DELETE" });
    load();
  }

  const received = items.filter((i) => i.receiver_id === userId);
  const sent = items.filter((i) => i.sender_id === userId);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E5DFD2] pb-5">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Connections
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
          Interests Received &amp; Sent
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No interests yet"
            description="Browse opposite-gender profiles and send an interest when you find a suitable match."
            action={
              <Link
                href="/browse"
                className="rounded-lg bg-[#1E5B46] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Discover Profiles
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              Received ({received.length})
            </h2>
            <div className="mt-4 divide-y divide-[#E5DFD2]">
              {received.length === 0 ? (
                <p className="py-4 text-xs text-[#76808F]">
                  No interests received yet.
                </p>
              ) : (
                received.map((item) => (
                  <div key={item.id} className="space-y-2 py-4">
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/profiles/${item.sender_id}`}
                        className="text-sm font-semibold text-[#1E5B46] hover:underline"
                      >
                        View Sender Profile
                      </Link>
                      <StatusBadge
                        tone={
                          item.status === "accepted"
                            ? "emerald"
                            : item.status === "declined"
                            ? "danger"
                            : "gold"
                        }
                      >
                        {item.status}
                      </StatusBadge>
                    </div>
                    {item.note && (
                      <p className="text-xs text-[#4A5565]">{item.note}</p>
                    )}
                    {item.status === "pending" && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => respond(item.id, "accepted")}
                          className="inline-flex items-center gap-1 rounded-md bg-[#1E5B46] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => respond(item.id, "declined")}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E5DFD2] px-3 py-1.5 text-xs font-semibold text-[#4A5565]"
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
              Sent ({sent.length})
            </h2>
            <div className="mt-4 divide-y divide-[#E5DFD2]">
              {sent.length === 0 ? (
                <p className="py-4 text-xs text-[#76808F]">
                  You have not sent any interests yet.
                </p>
              ) : (
                sent.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-4"
                  >
                    <Link
                      href={`/profiles/${item.receiver_id}`}
                      className="text-sm font-semibold text-[#1E5B46] hover:underline"
                    >
                      View Recipient Profile
                    </Link>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        tone={
                          item.status === "accepted"
                            ? "emerald"
                            : item.status === "declined"
                            ? "danger"
                            : "gold"
                        }
                      >
                        {item.status}
                      </StatusBadge>
                      {item.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => withdraw(item.id)}
                          className="rounded border border-[#E5DFD2] px-2 py-1 text-[11px] font-medium text-[#4A5565] hover:border-red-300 hover:text-red-700"
                        >
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
