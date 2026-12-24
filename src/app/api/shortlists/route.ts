import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findProfileById, toPublicProfile } from "@/lib/db";
import { listShortlists, toggleShortlist } from "@/lib/db-extended";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const shortlists = await listShortlists(session.userId);
  const enriched = await Promise.all(
    shortlists.map(async (s) => {
      const p = await findProfileById(s.target_profile_id);
      return {
        ...s,
        profile: p ? toPublicProfile(p, null) : null,
      };
    })
  );
  return NextResponse.json({ shortlists: enriched });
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
