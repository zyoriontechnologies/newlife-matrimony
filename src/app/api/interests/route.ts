import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findProfileById } from "@/lib/db";
import { listInterestsForUser, sendInterest } from "@/lib/db-extended";
import { sanitizeText } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const interests = await listInterestsForUser(session.userId);
  return NextResponse.json({ interests });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { receiverId, note } = await request.json();
    if (!receiverId || receiverId === session.userId) {
      return NextResponse.json(
        { error: "Valid target profile is required." },
        { status: 400 }
      );
    }

    const target = await findProfileById(String(receiverId));
    if (!target || target.gender === session.gender) {
      return NextResponse.json(
        { error: "Target profile is not eligible." },
        { status: 403 }
      );
    }

    const interest = await sendInterest(
      session.userId,
      target.id,
      sanitizeText(note, 300)
    );
    return NextResponse.json({ interest }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not send interest.";
    const status = msg.includes("INTEREST_ALREADY_EXISTS") ? 409 : 400;
    const friendly =
      status === 409
        ? "You have already sent an interest to this profile."
        : msg;
    return NextResponse.json({ error: friendly }, { status });
  }
}
