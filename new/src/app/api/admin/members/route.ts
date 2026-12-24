import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listAllMembersForAdmin } from "@/lib/db-extended";

export async function GET(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 25)));

  const result = await listAllMembersForAdmin(page, limit);
  return NextResponse.json({ ok: true, ...result });
}
