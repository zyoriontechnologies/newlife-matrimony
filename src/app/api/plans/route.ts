import { NextResponse } from "next/server";
import { listMembershipPlans } from "@/lib/plans-service";

export async function GET() {
  const plans = await listMembershipPlans(false);
  return NextResponse.json({ ok: true, plans });
}
