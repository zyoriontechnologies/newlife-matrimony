import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateProfile } from "@/lib/db";

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = await updateProfile(session.userId, {
      full_name: body.full_name,
      marital_status: body.marital_status,
      region: body.region,
      religion: body.religion,
      caste: body.caste,
      subcaste: body.subcaste,
      education: body.education,
      occupation: body.occupation,
      description: body.description,
      whatsapp: body.whatsapp,
      photo_url: body.photo_url,
      height: body.height,
      mother_tongue: body.mother_tongue,
      income: body.income,
      location: body.location,
      employment_type: body.employment_type,
      family_details: body.family_details,
      partner_preferences: body.partner_preferences,
      photos: Array.isArray(body.photos) ? body.photos.slice(0, 5) : undefined,
    } as Record<string, unknown>);

    if (!updated) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    const { password_hash: _, ...safe } = updated;
    void _;
    return NextResponse.json({ profile: safe });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
