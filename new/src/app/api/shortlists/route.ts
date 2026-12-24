import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { listShortlists, toggleShortlist } from "@/lib/db-extended";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const shortlists = await listShortlists(session.userId);
  return NextResponse.json({ shortlists });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { targetProfileId } = await request.json();
  if (!targetProfileId) {
    return NextResponse.json(
      { error: "Target profile ID is required." },
      { status: 400 }
    );
  }
  const result = await toggleShortlist(session.userId, String(targetProfileId));
  return NextResponse.json(result);
}
