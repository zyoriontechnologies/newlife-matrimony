import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import type { Gender } from "@/lib/constants";
import { findProfileById, listOppositeGenderProfiles } from "@/lib/db";
import { rankMatches } from "@/lib/matching";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const viewer = await findProfileById(session.userId);
  if (!viewer) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  const candidates = await listOppositeGenderProfiles(
    session.userId,
    session.gender as Gender
  );
  const matches = rankMatches(viewer, candidates);

  return NextResponse.json({ matches });
}
