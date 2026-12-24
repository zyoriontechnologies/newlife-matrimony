import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findProfileById, getActiveUnlock } from "@/lib/db";
import {
  listConversationsForUser,
  listMessagesInConversation,
  sendMessageBetweenUsers,
} from "@/lib/db-extended";
import { sanitizeText } from "@/lib/security";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId");
  if (conversationId) {
    const messages = await listMessagesInConversation(
      conversationId,
      session.userId
    );
    return NextResponse.json({ messages });
  }

  const conversations = await listConversationsForUser(session.userId);
  const enriched = await Promise.all(
    conversations.map(async (c) => {
      const otherId =
        c.participant_a_id === session.userId
          ? c.participant_b_id
          : c.participant_a_id;
      const other = await findProfileById(otherId);
      return {
        ...c,
        otherUser: other
          ? {
              id: other.id,
              full_name: other.full_name,
              region: other.region,
            }
          : { id: otherId, full_name: "Member", region: "" },
      };
    })
  );

  return NextResponse.json({ conversations: enriched });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { receiverId, body } = await request.json();
    const cleanBody = sanitizeText(body, 1500);
    if (!receiverId || !cleanBody) {
      return NextResponse.json(
        { error: "Receiver and message body are required." },
        { status: 400 }
      );
    }

    const receiver = await findProfileById(String(receiverId));
    if (!receiver || receiver.gender === session.gender) {
      return NextResponse.json(
        { error: "Recipient profile is not eligible for messaging." },
        { status: 403 }
      );
    }

    // Messaging unlock gate: sender must have an active 30-day unlock
    // OR an existing conversation already initiated by the other party.
    const [unlock, existingConvs] = await Promise.all([
      getActiveUnlock(session.userId, receiver.id),
      listConversationsForUser(session.userId),
    ]);
    const hasConversation = existingConvs.some(
      (c) =>
        (c.participant_a_id === session.userId &&
          c.participant_b_id === receiver.id) ||
        (c.participant_b_id === session.userId &&
          c.participant_a_id === receiver.id)
    );

    if (!unlock && !hasConversation) {
      return NextResponse.json(
        {
          error:
            "Please unlock this profile's contact details (Silver ₹20 or Credit Pack) to start messaging.",
          code: "UNLOCK_REQUIRED",
        },
        { status: 403 }
      );
    }

    const result = await sendMessageBetweenUsers(
      session.userId,
      receiver.id,
      cleanBody
    );
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to send message.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
