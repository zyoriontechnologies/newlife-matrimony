import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import type { PlanCode } from "@/lib/constants";
import { recordAuditLog } from "@/lib/db-extended";
import {
  listMembershipPlans,
  updateMembershipPlan,
} from "@/lib/plans-service";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const plans = await listMembershipPlans(true);
  return NextResponse.json({ ok: true, plans });
}

export async function PUT(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code, priceInr, contacts, planValidityMonths, isActive } =
    await request.json();
  if (!code) {
    return NextResponse.json(
      { error: "Plan code is required." },
      { status: 400 }
    );
  }

  const updated = await updateMembershipPlan(code as PlanCode, {
    priceInr: priceInr !== undefined ? Number(priceInr) : undefined,
    contacts: contacts !== undefined ? Number(contacts) : undefined,
    planValidityMonths,
    isActive,
  });

  if (!updated) {
    return NextResponse.json({ error: "Plan not found." }, { status: 404 });
  }

  await recordAuditLog({
    actorRole: "admin",
    action: "membership_plan_updated",
    entityType: "membership_plan",
    entityId: code,
    metadata: { priceInr, contacts, isActive },
  });

  return NextResponse.json({ ok: true, plan: updated });
}
