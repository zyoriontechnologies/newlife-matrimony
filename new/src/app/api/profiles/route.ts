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
  const sortParam = searchParams.get("sort");
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

  const allProfiles = await listOppositeGenderProfiles(
    session.userId,
    session.gender as Gender,
    {
      region: searchParams.get("region") || undefined,
      marital_status: searchParams.get("marital_status") || undefined,
      religion: searchParams.get("religion") || undefined,
      caste: searchParams.get("caste") || undefined,
      subcaste: searchParams.get("subcaste") || undefined,
      education: searchParams.get("education") || undefined,
      occupation: searchParams.get("occupation") || undefined,
      employment_type: searchParams.get("employment_type") || undefined,
      mother_tongue: searchParams.get("mother_tongue") || undefined,
      location: searchParams.get("location") || undefined,
      minAge: minAgeParam ? Number(minAgeParam) : undefined,
      maxAge: maxAgeParam ? Number(maxAgeParam) : undefined,
      search: searchParams.get("search") || undefined,
      sort:
        sortParam === "age_asc" || sortParam === "age_desc"
          ? sortParam
          : "newest",
    }
  );

  const total = allProfiles.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const profiles = allProfiles.slice(start, start + limit);

  return NextResponse.json({
    profiles,
    total,
    page,
    totalPages,
  });
}
