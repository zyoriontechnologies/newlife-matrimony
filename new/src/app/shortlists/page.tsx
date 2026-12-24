"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { PublicProfile } from "@/lib/types";

interface ShortlistItem {
  id: string;
  target_profile_id: string;
  created_at: string;
  profile?: PublicProfile | null;
}

export default function ShortlistsPage() {
  const router = useRouter();
  const [items, setItems] = useState<ShortlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/shortlists", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setItems(data.shortlists || []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  async function remove(targetProfileId: string) {
    await fetch("/api/shortlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetProfileId }),
    });
    load();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-48 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E5DFD2] pb-5">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Saved Matches
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
          Shortlisted Profiles ({items.length})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your shortlist is empty"
            description="Save profiles while browsing to compare and revisit them easily."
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
        <div className="mt-6 divide-y divide-[#E5DFD2] rounded-xl border border-[#E5DFD2] bg-white">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
            >
              <div>
                <Link
                  href={`/profiles/${item.target_profile_id}`}
                  className="font-display text-xl font-semibold text-[#1E5B46] hover:underline"
                >
                  {item.profile?.full_name || "Shortlisted Profile"}
                </Link>
                {item.profile && (
                  <p className="mt-0.5 text-xs text-[#4A5565]">
                    {item.profile.age} yrs • {item.profile.region} •{" "}
                    {item.profile.education} • {item.profile.occupation}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => remove(item.target_profile_id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD2] px-3 py-1.5 text-xs font-medium text-[#4A5565] hover:border-red-300 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
