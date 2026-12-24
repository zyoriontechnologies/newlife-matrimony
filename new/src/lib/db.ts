import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import {
  CONTACT_UNLOCK_DAYS,
  MAX_CUSTOMER_ACCOUNTS,
  PLANS,
  calculateAge,
  normalizePhone,
  type Gender,
  type PlanCode,
} from "./constants";
import { SEED_PROFILES } from "./seed-data";
import type {
  ContactUnlockRecord,
  PaymentRecord,
  ProfileFilters,
  ProfileRecord,
  PublicProfile,
  SubscriptionRecord,
} from "./types";

interface LocalDbShape {
  profiles: ProfileRecord[];
  subscriptions: SubscriptionRecord[];
  contact_unlocks: ContactUnlockRecord[];
  payments: PaymentRecord[];
}

const LOCAL_DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), "newlife-local-db.json")
  : path.join(process.cwd(), "data", "local-db.json");

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getSupabaseAdmin(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export function ensureLocalDb(): LocalDbShape & Record<string, unknown> {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initial: LocalDbShape = {
      profiles: SEED_PROFILES,
      subscriptions: [],
      contact_unlocks: [],
      payments: [],
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial as LocalDbShape & Record<string, unknown>;
  }
  const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
  return JSON.parse(raw) as LocalDbShape & Record<string, unknown>;
}

export function saveLocalDb(data: LocalDbShape & Record<string, unknown>): void {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export async function getCustomerCapacityStats(): Promise<{
  current: number;
  max: number;
  remaining: number;
  isFull: boolean;
}> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { count, error } = await sb
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null);
    if (error) throw new Error(error.message);
    const current = count || 0;
    return {
      current,
      max: MAX_CUSTOMER_ACCOUNTS,
      remaining: Math.max(0, MAX_CUSTOMER_ACCOUNTS - current),
      isFull: current >= MAX_CUSTOMER_ACCOUNTS,
    };
  }
  const db = ensureLocalDb();
  const current = db.profiles.filter(
    (p) => !(p as unknown as { deleted_at?: string | null }).deleted_at
  ).length;
  return {
    current,
    max: MAX_CUSTOMER_ACCOUNTS,
    remaining: Math.max(0, MAX_CUSTOMER_ACCOUNTS - current),
    isFull: current >= MAX_CUSTOMER_ACCOUNTS,
  };
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function toPublicProfile(
  profile: ProfileRecord,
  activeUnlock?: ContactUnlockRecord | null
): PublicProfile {
  const now = Date.now();
  const isUnlocked = Boolean(
    activeUnlock && new Date(activeUnlock.expires_at).getTime() > now
  );

  return {
    id: profile.id,
    full_name: profile.full_name,
    gender: profile.gender,
    dob: profile.dob,
    age: calculateAge(profile.dob),
    marital_status: profile.marital_status,
    region: profile.region,
    religion: profile.religion,
    caste: profile.caste,
    subcaste: profile.subcaste,
    education: profile.education,
    occupation: profile.occupation,
    description: profile.description,
    photo_url: profile.photo_url,
    created_at: profile.created_at,
    is_unlocked: isUnlocked,
    unlock_expires_at: isUnlocked && activeUnlock ? activeUnlock.expires_at : null,
    contact: isUnlocked
      ? {
          email: profile.email,
          phone: profile.phone,
          whatsapp: profile.whatsapp,
        }
      : undefined,
  };
}

export async function findProfileByIdentifier(
  identifier: string
): Promise<ProfileRecord | null> {
  const trimmed = identifier.trim();
  const emailLower = trimmed.toLowerCase();
  const phoneNorm = normalizePhone(trimmed);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: byEmail } = await sb
      .from("profiles")
      .select("*")
      .ilike("email", emailLower)
      .maybeSingle();
    if (byEmail) return byEmail as ProfileRecord;

    const { data: byPhone } = await sb
      .from("profiles")
      .select("*")
      .eq("phone", phoneNorm)
      .maybeSingle();
    return (byPhone as ProfileRecord) || null;
  }

  const db = ensureLocalDb();
  return (
    db.profiles.find(
      (p) =>
        p.email.toLowerCase() === emailLower ||
        normalizePhone(p.phone) === phoneNorm
    ) || null
  );
}

export async function findProfileById(
  id: string
): Promise<ProfileRecord | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return (data as ProfileRecord) || null;
  }
  const db = ensureLocalDb();
  return db.profiles.find((p) => p.id === id) || null;
}

export async function createProfile(
  input: Omit<ProfileRecord, "id" | "created_at" | "updated_at">
): Promise<ProfileRecord> {
  const now = new Date().toISOString();
  const normalizedPhone = normalizePhone(input.phone);
  const normalizedWhatsapp = normalizePhone(input.whatsapp || input.phone);
  const emailLower = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const capacity = await getCustomerCapacityStats();
    if (capacity.isFull) {
      throw new Error(
        "CUSTOMER_CAPACITY_REACHED: Maximum limit of 100 registered customer accounts has been reached."
      );
    }
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .insert({
        ...input,
        email: emailLower,
        phone: normalizedPhone,
        whatsapp: normalizedWhatsapp,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ProfileRecord;
  }

  const db = ensureLocalDb();
  const activeCustomers = db.profiles.filter(
    (p) => !(p as unknown as { deleted_at?: string | null }).deleted_at
  ).length;
  if (activeCustomers >= MAX_CUSTOMER_ACCOUNTS) {
    throw new Error(
      "CUSTOMER_CAPACITY_REACHED: Maximum limit of 100 registered customer accounts has been reached."
    );
  }
  const exists = db.profiles.some(
    (p) =>
      p.email.toLowerCase() === emailLower ||
      normalizePhone(p.phone) === normalizedPhone
  );
  if (exists) {
    throw new Error("An account with this Email ID or Phone Number already exists.");
  }

  const record: ProfileRecord = {
    ...input,
    id: crypto.randomUUID(),
    email: emailLower,
    phone: normalizedPhone,
    whatsapp: normalizedWhatsapp,
    created_at: now,
    updated_at: now,
  };
  db.profiles.unshift(record);
  saveLocalDb(db);
  return record;
}

export async function updateProfile(
  id: string,
  updates: Partial<
    Pick<
      ProfileRecord,
      | "full_name"
      | "marital_status"
      | "region"
      | "religion"
      | "caste"
      | "subcaste"
      | "education"
      | "occupation"
      | "description"
      | "photo_url"
      | "whatsapp"
    >
  >
): Promise<ProfileRecord | null> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .update({ ...updates, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ProfileRecord;
  }

  const db = ensureLocalDb();
  const idx = db.profiles.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.profiles[idx] = {
    ...db.profiles[idx],
    ...updates,
    updated_at: now,
  };
  saveLocalDb(db);
  return db.profiles[idx];
}

export async function getActiveUnlocksForViewer(
  viewerId: string
): Promise<ContactUnlockRecord[]> {
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("contact_unlocks")
      .select("*")
      .eq("viewer_id", viewerId)
      .gt("expires_at", nowIso)
      .order("unlocked_at", { ascending: false });
    return (data as ContactUnlockRecord[]) || [];
  }

  const db = ensureLocalDb();
  const nowMs = Date.now();
  return db.contact_unlocks
    .filter(
      (u) =>
        u.viewer_id === viewerId && new Date(u.expires_at).getTime() > nowMs
    )
    .sort(
      (a, b) =>
        new Date(b.unlocked_at).getTime() - new Date(a.unlocked_at).getTime()
    );
}

export async function getActiveUnlock(
  viewerId: string,
  targetProfileId: string
): Promise<ContactUnlockRecord | null> {
  const unlocks = await getActiveUnlocksForViewer(viewerId);
  return unlocks.find((u) => u.target_profile_id === targetProfileId) || null;
}

export async function listOppositeGenderProfiles(
  viewerId: string,
  viewerGender: Gender,
  filters: ProfileFilters = {}
): Promise<PublicProfile[]> {
  const targetGender: Gender = viewerGender === "Male" ? "Female" : "Male";
  let profiles: ProfileRecord[] = [];

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    let query = sb
      .from("profiles")
      .select("*")
      .eq("gender", targetGender)
      .neq("id", viewerId)
      .order("created_at", { ascending: false });

    if (filters.region) query = query.eq("region", filters.region);
    if (filters.marital_status)
      query = query.eq("marital_status", filters.marital_status);
    if (filters.religion) query = query.eq("religion", filters.religion);

    const { data } = await query;
    profiles = (data as ProfileRecord[]) || [];
  } else {
    const db = ensureLocalDb();
    profiles = db.profiles.filter(
      (p) => p.gender === targetGender && p.id !== viewerId
    );
  }

  const activeUnlocks = await getActiveUnlocksForViewer(viewerId);
  const unlockMap = new Map<string, ContactUnlockRecord>();
  for (const u of activeUnlocks) {
    if (!unlockMap.has(u.target_profile_id)) {
      unlockMap.set(u.target_profile_id, u);
    }
  }

  const filtered = profiles.filter((p) => {
    const ext = p as ProfileRecord & {
      employment_type?: string;
      mother_tongue?: string;
      location?: string;
      is_active?: boolean;
      deleted_at?: string | null;
    };
    if (ext.deleted_at || ext.is_active === false) return false;
    if (filters.region && p.region !== filters.region) return false;
    if (filters.marital_status && p.marital_status !== filters.marital_status)
      return false;
    if (filters.religion && p.religion !== filters.religion) return false;
    if (
      filters.caste &&
      !p.caste.toLowerCase().includes(filters.caste.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      filters.subcaste &&
      !p.subcaste.toLowerCase().includes(filters.subcaste.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      filters.education &&
      !p.education.toLowerCase().includes(filters.education.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      filters.occupation &&
      !p.occupation
        .toLowerCase()
        .includes(filters.occupation.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      filters.employment_type &&
      ext.employment_type !== filters.employment_type
    ) {
      return false;
    }
    if (
      filters.mother_tongue &&
      !(ext.mother_tongue || "")
        .toLowerCase()
        .includes(filters.mother_tongue.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      filters.location &&
      !(ext.location || "")
        .toLowerCase()
        .includes(filters.location.trim().toLowerCase())
    ) {
      return false;
    }
    const age = calculateAge(p.dob);
    if (filters.minAge && age < filters.minAge) return false;
    if (filters.maxAge && age > filters.maxAge) return false;
    if (filters.search) {
      const q = filters.search.trim().toLowerCase();
      const hay = [
        p.full_name,
        p.education,
        p.occupation,
        p.caste,
        p.subcaste,
        p.region,
        ext.location || "",
        ext.mother_tongue || "",
        p.description,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === "age_asc") {
    filtered.sort((a, b) => calculateAge(a.dob) - calculateAge(b.dob));
  } else if (filters.sort === "age_desc") {
    filtered.sort((a, b) => calculateAge(b.dob) - calculateAge(a.dob));
  } else {
    filtered.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  return filtered.map((p) => toPublicProfile(p, unlockMap.get(p.id) || null));
}

export async function getActiveSubscriptions(
  userId: string
): Promise<SubscriptionRecord[]> {
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .gt("remaining_credits", 0)
      .gt("expires_at", nowIso)
      .order("expires_at", { ascending: true });
    return (data as SubscriptionRecord[]) || [];
  }

  const db = ensureLocalDb();
  const nowMs = Date.now();
  return db.subscriptions
    .filter(
      (s) =>
        s.user_id === userId &&
        s.status === "active" &&
        s.remaining_credits > 0 &&
        new Date(s.expires_at).getTime() > nowMs
    )
    .sort(
      (a, b) =>
        new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime()
    );
}

export async function getTotalRemainingCredits(userId: string): Promise<number> {
  const subs = await getActiveSubscriptions(userId);
  return subs.reduce((acc, s) => acc + s.remaining_credits, 0);
}

export async function unlockWithPlanCredit(
  viewerId: string,
  targetProfileId: string
): Promise<ContactUnlockRecord> {
  const existing = await getActiveUnlock(viewerId, targetProfileId);
  if (existing) return existing;

  const subs = await getActiveSubscriptions(viewerId);
  const sub = subs[0];
  if (!sub) {
    throw new Error(
      "No active contact credits remaining. Please purchase a plan or use Silver ₹20 pay-per-profile."
    );
  }

  const now = new Date();
  const expiresAt = addDays(now, CONTACT_UNLOCK_DAYS).toISOString();
  const newRemaining = sub.remaining_credits - 1;
  const newStatus = newRemaining <= 0 ? "exhausted" : "active";

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { error: subErr } = await sb
      .from("subscriptions")
      .update({ remaining_credits: newRemaining, status: newStatus })
      .eq("id", sub.id);
    if (subErr) throw new Error(subErr.message);

    const { data, error } = await sb
      .from("contact_unlocks")
      .insert({
        viewer_id: viewerId,
        target_profile_id: targetProfileId,
        source: "plan_credit",
        subscription_id: sub.id,
        unlocked_at: now.toISOString(),
        expires_at: expiresAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ContactUnlockRecord;
  }

  const db = ensureLocalDb();
  const subIdx = db.subscriptions.findIndex((s) => s.id === sub.id);
  db.subscriptions[subIdx].remaining_credits = newRemaining;
  db.subscriptions[subIdx].status = newStatus;

  const unlock: ContactUnlockRecord = {
    id: crypto.randomUUID(),
    viewer_id: viewerId,
    target_profile_id: targetProfileId,
    source: "plan_credit",
    subscription_id: sub.id,
    unlocked_at: now.toISOString(),
    expires_at: expiresAt,
  };
  db.contact_unlocks.unshift(unlock);
  saveLocalDb(db);
  return unlock;
}

export async function recordVerifiedPaymentAndActivate(params: {
  userId: string;
  planCode: PlanCode;
  targetProfileId?: string | null;
  razorpayOrderId: string;
  razorpayPaymentId: string;
}): Promise<{
  payment: PaymentRecord;
  subscription?: SubscriptionRecord;
  unlock?: ContactUnlockRecord;
}> {
  const plan = PLANS[params.planCode];
  const now = new Date();
  const nowIso = now.toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: paymentData, error: payErr } = await sb
      .from("payments")
      .insert({
        user_id: params.userId,
        plan_code: params.planCode,
        target_profile_id: params.targetProfileId || null,
        amount_inr: plan.priceInr,
        razorpay_order_id: params.razorpayOrderId,
        razorpay_payment_id: params.razorpayPaymentId,
        status: "paid",
        created_at: nowIso,
      })
      .select("*")
      .single();
    if (payErr) throw new Error(payErr.message);

    if (params.planCode === "silver") {
      if (!params.targetProfileId) {
        throw new Error("Target profile is required for Silver pay-per-profile unlock.");
      }
      const { data: unlockData, error: unlockErr } = await sb
        .from("contact_unlocks")
        .insert({
          viewer_id: params.userId,
          target_profile_id: params.targetProfileId,
          source: "silver_direct",
          subscription_id: null,
          unlocked_at: nowIso,
          expires_at: addDays(now, CONTACT_UNLOCK_DAYS).toISOString(),
        })
        .select("*")
        .single();
      if (unlockErr) throw new Error(unlockErr.message);
      return {
        payment: paymentData as PaymentRecord,
        unlock: unlockData as ContactUnlockRecord,
      };
    }

    const { data: subData, error: subErr } = await sb
      .from("subscriptions")
      .insert({
        user_id: params.userId,
        plan_code: params.planCode,
        total_credits: plan.contacts,
        remaining_credits: plan.contacts,
        amount_inr: plan.priceInr,
        starts_at: nowIso,
        expires_at: addMonths(now, plan.planValidityMonths!).toISOString(),
        razorpay_order_id: params.razorpayOrderId,
        razorpay_payment_id: params.razorpayPaymentId,
        status: "active",
        created_at: nowIso,
      })
      .select("*")
      .single();
    if (subErr) throw new Error(subErr.message);
    return {
      payment: paymentData as PaymentRecord,
      subscription: subData as SubscriptionRecord,
    };
  }

  const db = ensureLocalDb();
  const payment: PaymentRecord = {
    id: crypto.randomUUID(),
    user_id: params.userId,
    plan_code: params.planCode,
    target_profile_id: params.targetProfileId || null,
    amount_inr: plan.priceInr,
    razorpay_order_id: params.razorpayOrderId,
    razorpay_payment_id: params.razorpayPaymentId,
    status: "paid",
    created_at: nowIso,
  };
  db.payments.unshift(payment);

  if (params.planCode === "silver") {
    if (!params.targetProfileId) {
      throw new Error("Target profile is required for Silver pay-per-profile unlock.");
    }
    const unlock: ContactUnlockRecord = {
      id: crypto.randomUUID(),
      viewer_id: params.userId,
      target_profile_id: params.targetProfileId,
      source: "silver_direct",
      subscription_id: null,
      unlocked_at: nowIso,
      expires_at: addDays(now, CONTACT_UNLOCK_DAYS).toISOString(),
    };
    db.contact_unlocks.unshift(unlock);
    saveLocalDb(db);
    return { payment, unlock };
  }

  const subscription: SubscriptionRecord = {
    id: crypto.randomUUID(),
    user_id: params.userId,
    plan_code: params.planCode,
    total_credits: plan.contacts,
    remaining_credits: plan.contacts,
    amount_inr: plan.priceInr,
    starts_at: nowIso,
    expires_at: addMonths(now, plan.planValidityMonths!).toISOString(),
    razorpay_order_id: params.razorpayOrderId,
    razorpay_payment_id: params.razorpayPaymentId,
    status: "active",
    created_at: nowIso,
  };
  db.subscriptions.unshift(subscription);
  saveLocalDb(db);
  return { payment, subscription };
}

export async function uploadProfilePhoto(
  userId: string,
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  const ext = path.extname(fileName) || ".jpg";
  const safeName = `${userId}-${Date.now()}${ext}`;

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "profile-photos";
    const { error } = await sb.storage
      .from(bucket)
      .upload(safeName, fileBuffer, { contentType, upsert: true });
    if (error) throw new Error(error.message);
    const { data } = sb.storage.from(bucket).getPublicUrl(safeName);
    return data.publicUrl;
  }

  if (process.env.VERCEL) {
    return `data:${contentType};base64,${fileBuffer.toString("base64")}`;
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadDir, safeName), fileBuffer);
  return `/uploads/${safeName}`;
}
