import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findProfileById } from "@/lib/db";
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
  return NextResponse.json({ conversations });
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
    const result = await sendMessageBetweenUsers(
      session.userId,
      String(receiverId),
      cleanBody
    );
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to send message.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
