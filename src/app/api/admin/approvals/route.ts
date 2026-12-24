import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateMemberApproval } from "@/lib/db-extended";
import { sanitizeText } from "@/lib/security";

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { profileId, status, reason } = await request.json();
  if (
    !profileId ||
    (status !== "approved" && status !== "rejected" && status !== "suspended")
  ) {
    return NextResponse.json(
      { error: "Valid profileId and status are required." },
      { status: 400 }
    );
  }

  const updated = await updateMemberApproval(
    String(profileId),
    status,
    sanitizeText(reason, 500)
  );
  if (!updated) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, profile: updated });
}
