"use client";

import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";

interface Conversation {
  id: string;
  participant_a_id: string;
  participant_b_id: string;
  last_message_at: string;
  otherUser?: {
    id: string;
    full_name: string;
    region: string;
  };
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
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadConversations = useCallback(async () => {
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
    setError("");
    const receiverId =
      activeConv.participant_a_id === userId
        ? activeConv.participant_b_id
        : activeConv.participant_a_id;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId, body }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not send message.");
      return;
    }
    setBody("");
    const msgsRes = await fetch(
      `/api/messages?conversationId=${activeConv.id}`,
      { cache: "no-store" }
    );
    const msgsData = await msgsRes.json();
    setMessages(msgsData.messages || []);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="h-64 animate-pulse rounded-xl border border-[#E5DFD2] bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
      <div className="border-b border-[#E5DFD2] pb-4">
        <h1 className="font-display text-2xl font-semibold text-[#1E5B46] sm:text-3xl">
          Messages
        </h1>
        <p className="text-xs text-[#76808F]">
          Direct messaging is enabled for unlocked profiles and active replies.
        </p>
      </div>

      {conversations.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No conversations yet"
            description="Unlock a profile's contact details to start a direct conversation."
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
        <div className="mt-4 grid overflow-hidden rounded-xl border border-[#E5DFD2] bg-white md:grid-cols-12">
          {/* Conversations List */}
          <aside
            className={`${
              mobileShowChat ? "hidden md:block" : "block"
            } divide-y divide-[#E5DFD2] border-[#E5DFD2] md:col-span-4 md:border-r`}
          >
            {conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveConv(c);
                  setMobileShowChat(true);
                }}
                className={`block w-full px-4 py-3.5 text-left transition-colors ${
                  activeConv?.id === c.id
                    ? "bg-[#FAF8F4] text-[#1E5B46]"
                    : "text-[#4A5565] hover:bg-[#FAF8F4]/60"
                }`}
              >
                <p className="text-sm font-semibold text-[#1E5B46]">
                  {c.otherUser?.full_name || "Member"}
                </p>
                <p className="mt-0.5 text-[11px] text-[#76808F]">
                  {c.otherUser?.region ? `${c.otherUser.region} • ` : ""}
                  {new Date(c.last_message_at).toLocaleDateString("en-IN")}
                </p>
              </button>
            ))}
          </aside>

          {/* Chat Thread */}
          <section
            className={`${
              mobileShowChat ? "flex" : "hidden md:flex"
            } min-h-[380px] flex-col justify-between p-4 sm:p-5 md:col-span-8`}
          >
            <div>
              {activeConv && (
                <div className="mb-3 flex items-center justify-between border-b border-[#E5DFD2] pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E5B46] md:hidden"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </button>
                  <p className="text-sm font-semibold text-[#1E5B46]">
                    {activeConv.otherUser?.full_name || "Member"}
                  </p>
                  <Link
                    href={`/profiles/${
                      activeConv.otherUser?.id ||
                      (activeConv.participant_a_id === userId
                        ? activeConv.participant_b_id
                        : activeConv.participant_a_id)
                    }`}
                    className="text-xs font-semibold text-[#B5944B] hover:underline"
                  >
                    View Profile
                  </Link>
                </div>
              )}

              <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-lg px-3.5 py-2 text-sm sm:max-w-md ${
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
            </div>

            <div>
              {error && (
                <p className="mb-2 text-xs font-medium text-red-600">{error}</p>
              )}
              <form
                onSubmit={handleSend}
                className="mt-3 flex gap-2 border-t border-[#E5DFD2] pt-3"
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
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
