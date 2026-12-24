import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createReport, listNotifications } from "@/lib/db-extended";
import { sanitizeText } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const notifications = await listNotifications(session.userId);
  return NextResponse.json({ notifications });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { reportedProfileId, reason, details } = await request.json();
    if (!reportedProfileId || !reason) {
      return NextResponse.json(
        { error: "Reported profile and reason are required." },
        { status: 400 }
      );
    }
    const report = await createReport({
      reporterId: session.userId,
      reportedProfileId: String(reportedProfileId),
      reason: sanitizeText(reason, 200),
      details: sanitizeText(details, 1000),
    });
    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not submit report.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
