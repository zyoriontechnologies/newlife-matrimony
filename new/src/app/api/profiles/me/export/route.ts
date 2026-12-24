import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  findProfileById,
  getActiveSubscriptions,
  getActiveUnlocksForViewer,
} from "@/lib/db";
import {
  listInterestsForUser,
  listShortlists,
  recordAuditLog,
} from "@/lib/db-extended";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await findProfileById(session.userId);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  const { password_hash: _, ...safeProfile } = profile;
  void _;

  const [subscriptions, unlocks, interests, shortlists] = await Promise.all([
    getActiveSubscriptions(session.userId),
    getActiveUnlocksForViewer(session.userId),
    listInterestsForUser(session.userId),
    listShortlists(session.userId),
  ]);

  await recordAuditLog({
    actorRole: "customer",
    actorId: session.userId,
    action: "privacy_data_exported",
    entityType: "profile",
    entityId: session.userId,
  });

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    profile: safeProfile,
    subscriptions,
    contactUnlocks: unlocks,
    interests,
    shortlists,
  });
}
