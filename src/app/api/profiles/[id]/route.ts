import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  findProfileById,
  getActiveUnlock,
  getTotalRemainingCredits,
  toPublicProfile,
} from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const profile = await findProfileById(id);
  const ext = profile as
    | (typeof profile & { is_active?: boolean; deleted_at?: string | null })
    | null;
  if (!profile || ext?.deleted_at || ext?.is_active === false) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  // Enforce opposite-gender viewing rule (allow viewing own profile)
  if (profile.id !== session.userId && profile.gender === session.gender) {
    return NextResponse.json(
      { error: "You can only view opposite-gender profiles." },
      { status: 403 }
    );
  }

  const [activeUnlock, remainingCredits] = await Promise.all([
    getActiveUnlock(session.userId, profile.id),
    getTotalRemainingCredits(session.userId),
  ]);

  return NextResponse.json({
    profile: toPublicProfile(profile, activeUnlock),
    remainingCredits,
  });
}
