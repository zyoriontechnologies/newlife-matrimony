import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  findProfileById,
  getActiveUnlocksForViewer,
  getTotalRemainingCredits,
  toPublicProfile,
  unlockWithPlanCredit,
} from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const unlocks = await getActiveUnlocksForViewer(session.userId);
  const enriched = await Promise.all(
    unlocks.map(async (u) => {
      const target = await findProfileById(u.target_profile_id);
      return {
        ...u,
        profile: target ? toPublicProfile(target, u) : null,
      };
    })
  );

  return NextResponse.json({ unlocks: enriched });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { targetProfileId } = await request.json();
    if (!targetProfileId) {
      return NextResponse.json(
        { error: "Target profile ID is required." },
        { status: 400 }
      );
    }

    const target = await findProfileById(String(targetProfileId));
    if (!target) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }
    if (target.gender === session.gender) {
      return NextResponse.json(
        { error: "You can only unlock opposite-gender profiles." },
        { status: 403 }
      );
    }

    const unlock = await unlockWithPlanCredit(session.userId, target.id);
    const remainingCredits = await getTotalRemainingCredits(session.userId);

    return NextResponse.json({
      unlock,
      profile: toPublicProfile(target, unlock),
      remainingCredits,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unlock failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
