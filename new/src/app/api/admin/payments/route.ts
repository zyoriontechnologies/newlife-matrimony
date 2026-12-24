import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listSubscriptionsAndPaymentsForAdmin } from "@/lib/db-extended";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await listSubscriptionsAndPaymentsForAdmin();
  return NextResponse.json({ ok: true, ...data });
}
