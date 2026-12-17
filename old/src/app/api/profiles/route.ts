import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import type { Gender } from "@/lib/constants";
import { listOppositeGenderProfiles } from "@/lib/db";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const minAgeParam = searchParams.get("minAge");
  const maxAgeParam = searchParams.get("maxAge");

  const profiles = await listOppositeGenderProfiles(
    session.userId,
    session.gender as Gender,
    {
      region: searchParams.get("region") || undefined,
      marital_status: searchParams.get("marital_status") || undefined,
      religion: searchParams.get("religion") || undefined,
      caste: searchParams.get("caste") || undefined,
      subcaste: searchParams.get("subcaste") || undefined,
      minAge: minAgeParam ? Number(minAgeParam) : undefined,
      maxAge: maxAgeParam ? Number(maxAgeParam) : undefined,
      search: searchParams.get("search") || undefined,
    }
  );

  return NextResponse.json({ profiles });
}
