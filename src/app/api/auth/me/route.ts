import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { calculateAge } from "@/lib/constants";
import {
  findProfileById,
  getActiveSubscriptions,
  getActiveUnlocksForViewer,
  getTotalRemainingCredits,
} from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const profile = await findProfileById(session.userId);
  if (!profile) {
    return NextResponse.json({ user: null });
  }

  const [subscriptions, remainingCredits, unlocks] = await Promise.all([
    getActiveSubscriptions(profile.id),
    getTotalRemainingCredits(profile.id),
    getActiveUnlocksForViewer(profile.id),
  ]);

  const { password_hash: _, ...safeProfile } = profile;
  void _;

  return NextResponse.json({
    user: {
      ...safeProfile,
      age: calculateAge(profile.dob),
    },
    remainingCredits,
    subscriptions,
    activeUnlocksCount: unlocks.length,
  });
}
