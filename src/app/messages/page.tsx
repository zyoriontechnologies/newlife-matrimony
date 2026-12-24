"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";

interface Conversation {
  id: string;
  participant_a_id: string;
  participant_b_id: string;
  last_message_at: string;
}

interface Message {
  id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export default function MessagesPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);

  const loadConversations = useCallback(async () => {
    setLoading(true);
    const meRes = await fetch("/api/auth/me", { cache: "no-store" });
    const me = await meRes.json();
    if (!me.user) {
      router.push("/login");
      return;
    }
    setUserId(me.user.id);

    const res = await fetch("/api/messages", { cache: "no-store" });
    const data = await res.json();
    const list = (data.conversations || []) as Conversation[];
    setConversations(list);
    if (list.length > 0 && !activeConv) {
      setActiveConv(list[0]);
    }
    setLoading(false);
  }, [router, activeConv]);

  useEffect(() => {
    Promise.resolve().then(loadConversations);
  }, [loadConversations]);

  useEffect(() => {
    if (!activeConv) return;
    fetch(`/api/messages?conversationId=${activeConv.id}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []));
  }, [activeConv]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConv || !body.trim()) return;
    const receiverId =
      activeConv.participant_a_id === userId
        ? activeConv.participant_b_id
        : activeConv.participant_a_id;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId, body }),
    });
    if (res.ok) {
      setBody("");
      const msgsRes = await fetch(
        `/api/messages?conversationId=${activeConv.id}`,
        { cache: "no-store" }
      );
      const msgsData = await msgsRes.json();
      setMessages(msgsData.messages || []);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E5DFD2] pb-5">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
          Member Communications
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#1E5B46]">
          Messages
        </h1>
      </div>

      {conversations.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No conversations yet"
            description="Start a conversation from any opposite-gender profile page or unlock direct Email, Phone, and WhatsApp details."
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
        <div className="mt-6 grid overflow-hidden rounded-xl border border-[#E5DFD2] bg-white md:grid-cols-12">
          <aside className="divide-y divide-[#E5DFD2] border-b border-[#E5DFD2] md:col-span-4 md:border-r md:border-b-0">
            {conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveConv(c)}
                className={`block w-full px-5 py-4 text-left text-xs transition-colors ${
                  activeConv?.id === c.id
                    ? "bg-[#FAF8F4] font-semibold text-[#1E5B46]"
                    : "text-[#4A5565] hover:bg-[#FAF8F4]/60"
                }`}
              >
                Conversation •{" "}
                {new Date(c.last_message_at).toLocaleDateString("en-IN")}
              </button>
            ))}
          </aside>

          <section className="flex min-h-[360px] flex-col justify-between p-5 md:col-span-8">
            <div className="space-y-3 overflow-y-auto">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-md rounded-lg px-4 py-2.5 text-sm ${
                    m.sender_id === userId
                      ? "ml-auto bg-[#1E5B46] text-white"
                      : "bg-[#FAF8F4] text-[#141E28]"
                  }`}
                >
                  <p>{m.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      m.sender_id === userId
                        ? "text-white/70"
                        : "text-[#76808F]"
                    }`}
                  >
                    {new Date(m.created_at).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {m.sender_id === userId && (
                      <span className="ml-2">
                        {m.read_at ? "• Read" : "• Sent"}
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="mt-4 flex gap-2 border-t border-[#E5DFD2] pt-4"
            >
              <input
                type="text"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write a respectful message..."
                className="min-h-[42px] flex-1 rounded-lg border border-[#E5DFD2] px-3.5 text-sm outline-none focus:border-[#1E5B46]"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#1E5B46] px-4 text-xs font-semibold text-white hover:bg-[#164434]"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
