import { PLANS, type PlanCode, type PlanDefinition } from "./constants";
import {
  ensureLocalDb,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "./db";

export interface DynamicPlan extends PlanDefinition {
  isActive: boolean;
  messagingEnabled: boolean;
  profileVisibilityLimit: number | null;
}

function defaultDynamicPlans(): DynamicPlan[] {
  return Object.values(PLANS).map((p) => ({
    ...p,
    isActive: true,
    messagingEnabled: p.code !== "silver",
    profileVisibilityLimit: null,
  }));
}

export async function listMembershipPlans(
  includeInactive = false
): Promise<DynamicPlan[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    let query = sb.from("membership_plans").select("*").order("price_inr");
    if (!includeInactive) query = query.eq("is_active", true);
    const { data } = await query;
    if (data && data.length > 0) {
      return data.map((row) => {
        const base = PLANS[row.code as PlanCode] || PLANS.silver;
        return {
          ...base,
          code: row.code as PlanCode,
          name: row.name,
          priceInr: row.price_inr,
          contacts: row.contact_credits,
          planValidityMonths: row.validity_months,
          contactVisibilityDays: row.contact_visibility_days || 30,
          isActive: row.is_active !== false,
          messagingEnabled: row.code !== "silver",
          profileVisibilityLimit: null,
        };
      });
    }
  }

  const db = ensureLocalDb();
  if (!Array.isArray(db.membership_plans) || db.membership_plans.length === 0) {
    db.membership_plans = defaultDynamicPlans();
    saveLocalDb(db);
  }
  const plans = db.membership_plans as DynamicPlan[];
  return includeInactive ? plans : plans.filter((p) => p.isActive);
}

export async function getMembershipPlanByCode(
  code: PlanCode
): Promise<DynamicPlan | null> {
  const plans = await listMembershipPlans(true);
  return plans.find((p) => p.code === code) || null;
}

export async function updateMembershipPlan(
  code: PlanCode,
  updates: Partial<{
    priceInr: number;
    contacts: number;
    planValidityMonths: number | null;
    isActive: boolean;
  }>
): Promise<DynamicPlan | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("membership_plans")
      .update({
        ...(updates.priceInr !== undefined
          ? { price_inr: updates.priceInr }
          : {}),
        ...(updates.contacts !== undefined
          ? { contact_credits: updates.contacts }
          : {}),
        ...(updates.planValidityMonths !== undefined
          ? { validity_months: updates.planValidityMonths }
          : {}),
        ...(updates.isActive !== undefined
          ? { is_active: updates.isActive }
          : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("code", code)
      .select("*")
      .maybeSingle();
    if (!data) return null;
    return getMembershipPlanByCode(code);
  }

  const db = ensureLocalDb();
  const plans = await listMembershipPlans(true);
  const idx = plans.findIndex((p) => p.code === code);
  if (idx === -1) return null;
  plans[idx] = { ...plans[idx], ...updates };
  db.membership_plans = plans;
  saveLocalDb(db);
  return plans[idx];
}
