import crypto from "crypto";
import { hashPassword, verifyPassword } from "./auth";
import {
  ensureLocalDb,
  getCustomerCapacityStats,
  getSupabaseAdmin,
  isSupabaseConfigured,
  saveLocalDb,
} from "./db";
import type { PaymentRecord, ProfileRecord, SubscriptionRecord } from "./types";

export interface OtpTokenRecord {
  id: string;
  identifier: string;
  channel: "email" | "sms";
  code_hash: string;
  attempts: number;
  expires_at: string;
  consumed_at: string | null;
  created_at: string;
}

export interface InterestRecord {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: "pending" | "accepted" | "declined";
  note: string;
  created_at: string;
  updated_at: string;
}

export interface ShortlistRecord {
  id: string;
  user_id: string;
  target_profile_id: string;
  created_at: string;
}

export interface MessageRecord {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface ConversationRecord {
  id: string;
  participant_a_id: string;
  participant_b_id: string;
  last_message_at: string;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface IdVerificationRecord {
  id: string;
  profile_id: string;
  document_type: "aadhaar" | "passport" | "driving_license" | "voter_id" | "pan";
  storage_path: string;
  status: "pending" | "approved" | "rejected";
  reviewer_note: string;
  reviewed_at: string | null;
  created_at: string;
}

export interface ReportRecord {
  id: string;
  reporter_id: string;
  reported_profile_id: string;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  resolution_note: string;
  resolved_at: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_role: "customer" | "admin" | "system";
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

function getExtendedArray<T>(
  db: Record<string, unknown>,
  key: string
): T[] {
  if (!Array.isArray(db[key])) {
    db[key] = [];
  }
  return db[key] as T[];
}

export async function recordAuditLog(params: {
  actorRole: "customer" | "admin" | "system";
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    await sb.from("audit_logs").insert({
      actor_role: params.actorRole,
      actor_id: params.actorId || null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || null,
      metadata: params.metadata || {},
      created_at: now,
    });
    return;
  }

  const db = ensureLocalDb();
  const logs = getExtendedArray<AuditLogRecord>(db, "audit_logs");
  logs.unshift({
    id: crypto.randomUUID(),
    actor_role: params.actorRole,
    actor_id: params.actorId || null,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId || null,
    metadata: params.metadata || {},
    created_at: now,
  });
  saveLocalDb(db);
}

/* ---------------- OTP Management ---------------- */

export async function createOtpToken(
  identifier: string,
  channel: "email" | "sms"
): Promise<{ code: string; expiresAt: string; cooldownRemainingSec: number }> {
  const normId = identifier.trim().toLowerCase();
  const now = Date.now();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: recent } = await sb
      .from("otp_tokens")
      .select("created_at")
      .eq("identifier", normId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recent) {
      const elapsed = (now - new Date(recent.created_at).getTime()) / 1000;
      if (elapsed < 60) {
        return {
          code: "",
          expiresAt: "",
          cooldownRemainingSec: Math.ceil(60 - elapsed),
        };
      }
    }

    const code = String(crypto.randomInt(100000, 999999));
    const code_hash = await hashPassword(code);
    const expiresAt = new Date(now + 5 * 60 * 1000).toISOString();

    await sb.from("otp_tokens").insert({
      identifier: normId,
      channel,
      code_hash,
      attempts: 0,
      expires_at: expiresAt,
      created_at: new Date(now).toISOString(),
    });
    return { code, expiresAt, cooldownRemainingSec: 0 };
  }

  const db = ensureLocalDb();
  const tokens = getExtendedArray<OtpTokenRecord>(db, "otp_tokens");
  const latest = tokens.find((t) => t.identifier === normId);
  if (latest) {
    const elapsed = (now - new Date(latest.created_at).getTime()) / 1000;
    if (elapsed < 60) {
      return {
        code: "",
        expiresAt: "",
        cooldownRemainingSec: Math.ceil(60 - elapsed),
      };
    }
  }

  const code = String(crypto.randomInt(100000, 999999));
  const code_hash = await hashPassword(code);
  const expiresAt = new Date(now + 5 * 60 * 1000).toISOString();

  tokens.unshift({
    id: crypto.randomUUID(),
    identifier: normId,
    channel,
    code_hash,
    attempts: 0,
    expires_at: expiresAt,
    consumed_at: null,
    created_at: new Date(now).toISOString(),
  });
  saveLocalDb(db);
  return { code, expiresAt, cooldownRemainingSec: 0 };
}

export async function verifyOtpToken(
  identifier: string,
  code: string
): Promise<{ valid: boolean; reason?: string }> {
  const normId = identifier.trim().toLowerCase();
  const now = Date.now();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: token } = await sb
      .from("otp_tokens")
      .select("*")
      .eq("identifier", normId)
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!token) return { valid: false, reason: "OTP_NOT_FOUND" };
    if (new Date(token.expires_at).getTime() <= now) {
      return { valid: false, reason: "OTP_EXPIRED" };
    }
    if (token.attempts >= 5) {
      return { valid: false, reason: "OTP_MAX_ATTEMPTS" };
    }

    const matches = await verifyPassword(code.trim(), token.code_hash);
    if (!matches) {
      await sb
        .from("otp_tokens")
        .update({ attempts: token.attempts + 1 })
        .eq("id", token.id);
      return { valid: false, reason: "OTP_INVALID" };
    }

    await sb
      .from("otp_tokens")
      .update({ consumed_at: new Date(now).toISOString() })
      .eq("id", token.id);
    return { valid: true };
  }

  const db = ensureLocalDb();
  const tokens = getExtendedArray<OtpTokenRecord>(db, "otp_tokens");
  const token = tokens.find(
    (t) => t.identifier === normId && t.consumed_at === null
  );
  if (!token) return { valid: false, reason: "OTP_NOT_FOUND" };
  if (new Date(token.expires_at).getTime() <= now) {
    return { valid: false, reason: "OTP_EXPIRED" };
  }
  if (token.attempts >= 5) {
    return { valid: false, reason: "OTP_MAX_ATTEMPTS" };
  }

  const matches = await verifyPassword(code.trim(), token.code_hash);
  if (!matches) {
    token.attempts += 1;
    saveLocalDb(db);
    return { valid: false, reason: "OTP_INVALID" };
  }

  token.consumed_at = new Date(now).toISOString();
  saveLocalDb(db);
  return { valid: true };
}

/* ---------------- Interests & Shortlists ---------------- */

export async function listInterestsForUser(userId: string) {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("interests")
      .select("*")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: false });
    return (data as InterestRecord[]) || [];
  }
  const db = ensureLocalDb();
  const items = getExtendedArray<InterestRecord>(db, "interests");
  return items.filter(
    (i) => i.sender_id === userId || i.receiver_id === userId
  );
}

export async function createNotification(params: {
  userId: string;
  type: string;
  title: string;
  body: string;
}) {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    await sb.from("notifications").insert({
      user_id: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      created_at: now,
    });
    return;
  }
  const db = ensureLocalDb();
  const items = getExtendedArray<NotificationRecord>(db, "notifications");
  items.unshift({
    id: crypto.randomUUID(),
    user_id: params.userId,
    type: params.type,
    title: params.title,
    body: params.body,
    read_at: null,
    created_at: now,
  });
  saveLocalDb(db);
}

export async function sendInterest(
  senderId: string,
  receiverId: string,
  note = ""
): Promise<InterestRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("interests")
      .select("*")
      .eq("sender_id", senderId)
      .eq("receiver_id", receiverId)
      .maybeSingle();

    if (existing && existing.status !== "declined") {
      throw new Error("INTEREST_ALREADY_EXISTS");
    }

    const { data, error } = await sb
      .from("interests")
      .upsert(
        {
          sender_id: senderId,
          receiver_id: receiverId,
          status: "pending",
          note,
          created_at: now,
          updated_at: now,
        },
        { onConflict: "sender_id,receiver_id" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);

    await createNotification({
      userId: receiverId,
      type: "interest_received",
      title: "New Interest Received",
      body: "A member has expressed interest in your profile.",
    });
    return data as InterestRecord;
  }

  const db = ensureLocalDb();
  const items = getExtendedArray<InterestRecord>(db, "interests");
  const existing = items.find(
    (i) => i.sender_id === senderId && i.receiver_id === receiverId
  );
  if (existing) {
    if (existing.status !== "declined") {
      throw new Error("INTEREST_ALREADY_EXISTS");
    }
    existing.status = "pending";
    existing.note = note;
    existing.updated_at = now;
    saveLocalDb(db);
    await createNotification({
      userId: receiverId,
      type: "interest_received",
      title: "New Interest Received",
      body: "A member has expressed interest in your profile.",
    });
    return existing;
  }
  const created: InterestRecord = {
    id: crypto.randomUUID(),
    sender_id: senderId,
    receiver_id: receiverId,
    status: "pending",
    note,
    created_at: now,
    updated_at: now,
  };
  items.unshift(created);
  saveLocalDb(db);
  await createNotification({
    userId: receiverId,
    type: "interest_received",
    title: "New Interest Received",
    body: "A member has expressed interest in your profile.",
  });
  return created;
}

export async function withdrawInterest(
  interestId: string,
  senderId: string
): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("interests")
      .delete()
      .eq("id", interestId)
      .eq("sender_id", senderId)
      .eq("status", "pending")
      .select("id");
    return Boolean(data && data.length > 0);
  }
  const db = ensureLocalDb();
  const items = getExtendedArray<InterestRecord>(db, "interests");
  const idx = items.findIndex(
    (i) =>
      i.id === interestId &&
      i.sender_id === senderId &&
      i.status === "pending"
  );
  if (idx === -1) return false;
  items.splice(idx, 1);
  saveLocalDb(db);
  return true;
}

export async function respondToInterest(
  interestId: string,
  receiverId: string,
  status: "accepted" | "declined"
): Promise<InterestRecord | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("interests")
      .update({ status, updated_at: now })
      .eq("id", interestId)
      .eq("receiver_id", receiverId)
      .select("*")
      .maybeSingle();
    return (data as InterestRecord) || null;
  }
  const db = ensureLocalDb();
  const items = getExtendedArray<InterestRecord>(db, "interests");
  const target = items.find(
    (i) => i.id === interestId && i.receiver_id === receiverId
  );
  if (!target) return null;
  target.status = status;
  target.updated_at = now;
  saveLocalDb(db);
  if (status === "accepted") {
    await createNotification({
      userId: target.sender_id,
      type: "interest_accepted",
      title: "Interest Accepted",
      body: "Your interest was accepted by a member.",
    });
  }
  return target;
}

export async function listShortlists(userId: string): Promise<ShortlistRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("shortlists")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return (data as ShortlistRecord[]) || [];
  }
  const db = ensureLocalDb();
  const items = getExtendedArray<ShortlistRecord>(db, "shortlists");
  return items.filter((s) => s.user_id === userId);
}

export async function toggleShortlist(
  userId: string,
  targetProfileId: string
): Promise<{ shortlisted: boolean }> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("shortlists")
      .select("id")
      .eq("user_id", userId)
      .eq("target_profile_id", targetProfileId)
      .maybeSingle();
    if (existing) {
      await sb.from("shortlists").delete().eq("id", existing.id);
      return { shortlisted: false };
    }
    await sb.from("shortlists").insert({
      user_id: userId,
      target_profile_id: targetProfileId,
    });
    return { shortlisted: true };
  }

  const db = ensureLocalDb();
  const items = getExtendedArray<ShortlistRecord>(db, "shortlists");
  const idx = items.findIndex(
    (s) => s.user_id === userId && s.target_profile_id === targetProfileId
  );
  if (idx >= 0) {
    items.splice(idx, 1);
    saveLocalDb(db);
    return { shortlisted: false };
  }
  items.unshift({
    id: crypto.randomUUID(),
    user_id: userId,
    target_profile_id: targetProfileId,
    created_at: new Date().toISOString(),
  });
  saveLocalDb(db);
  return { shortlisted: true };
}

/* ---------------- Conversations & Messages ---------------- */

export async function listConversationsForUser(
  userId: string
): Promise<ConversationRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("conversations")
      .select("*")
      .or(`participant_a_id.eq.${userId},participant_b_id.eq.${userId}`)
      .order("last_message_at", { ascending: false });
    return (data as ConversationRecord[]) || [];
  }
  const db = ensureLocalDb();
  const convs = getExtendedArray<ConversationRecord>(db, "conversations");
  return convs.filter(
    (c) => c.participant_a_id === userId || c.participant_b_id === userId
  );
}

export async function sendMessageBetweenUsers(
  senderId: string,
  receiverId: string,
  body: string
): Promise<{ conversation: ConversationRecord; message: MessageRecord }> {
  const [a, b] = [senderId, receiverId].sort();
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    let { data: conv } = await sb
      .from("conversations")
      .select("*")
      .eq("participant_a_id", a)
      .eq("participant_b_id", b)
      .maybeSingle();

    if (!conv) {
      const { data: createdConv, error } = await sb
        .from("conversations")
        .insert({
          participant_a_id: a,
          participant_b_id: b,
          last_message_at: now,
          created_at: now,
        })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      conv = createdConv;
    } else {
      await sb
        .from("conversations")
        .update({ last_message_at: now })
        .eq("id", conv.id);
    }

    const { data: msg, error: msgErr } = await sb
      .from("messages")
      .insert({
        conversation_id: conv.id,
        sender_id: senderId,
        body,
        created_at: now,
      })
      .select("*")
      .single();
    if (msgErr) throw new Error(msgErr.message);

    return {
      conversation: conv as ConversationRecord,
      message: msg as MessageRecord,
    };
  }

  const db = ensureLocalDb();
  const convs = getExtendedArray<ConversationRecord>(db, "conversations");
  const msgs = getExtendedArray<MessageRecord>(db, "messages");

  let conv = convs.find(
    (c) => c.participant_a_id === a && c.participant_b_id === b
  );
  if (!conv) {
    conv = {
      id: crypto.randomUUID(),
      participant_a_id: a,
      participant_b_id: b,
      last_message_at: now,
      created_at: now,
    };
    convs.unshift(conv);
  } else {
    conv.last_message_at = now;
  }

  const msg: MessageRecord = {
    id: crypto.randomUUID(),
    conversation_id: conv.id,
    sender_id: senderId,
    body,
    read_at: null,
    created_at: now,
  };
  msgs.push(msg);
  saveLocalDb(db);
  await createNotification({
    userId: receiverId,
    type: "new_message",
    title: "New Message Received",
    body: "You have received a new message from a member.",
  });
  return { conversation: conv, message: msg };
}

export async function listMessagesInConversation(
  conversationId: string,
  userId: string
): Promise<MessageRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: conv } = await sb
      .from("conversations")
      .select("*")
      .eq("id", conversationId)
      .or(`participant_a_id.eq.${userId},participant_b_id.eq.${userId}`)
      .maybeSingle();
    if (!conv) return [];

    const { data } = await sb
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    return (data as MessageRecord[]) || [];
  }

  const db = ensureLocalDb();
  const convs = getExtendedArray<ConversationRecord>(db, "conversations");
  const conv = convs.find(
    (c) =>
      c.id === conversationId &&
      (c.participant_a_id === userId || c.participant_b_id === userId)
  );
  if (!conv) return [];
  const msgs = getExtendedArray<MessageRecord>(db, "messages");
  const convMsgs = msgs.filter((m) => m.conversation_id === conversationId);
  let changed = false;
  const now = new Date().toISOString();
  for (const m of convMsgs) {
    if (m.sender_id !== userId && !m.read_at) {
      m.read_at = now;
      changed = true;
    }
  }
  if (changed) saveLocalDb(db);
  return convMsgs;
}

/* ---------------- Notifications & Reports ---------------- */

export async function listNotifications(
  userId: string
): Promise<NotificationRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    return (data as NotificationRecord[]) || [];
  }
  const db = ensureLocalDb();
  const items = getExtendedArray<NotificationRecord>(db, "notifications");
  return items.filter((n) => n.user_id === userId);
}

export async function createReport(params: {
  reporterId: string;
  reportedProfileId: string;
  reason: string;
  details: string;
}): Promise<ReportRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("reports")
      .insert({
        reporter_id: params.reporterId,
        reported_profile_id: params.reportedProfileId,
        reason: params.reason,
        details: params.details,
        status: "open",
        created_at: now,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ReportRecord;
  }
  const db = ensureLocalDb();
  const reports = getExtendedArray<ReportRecord>(db, "reports");
  const record: ReportRecord = {
    id: crypto.randomUUID(),
    reporter_id: params.reporterId,
    reported_profile_id: params.reportedProfileId,
    reason: params.reason,
    details: params.details,
    status: "open",
    resolution_note: "",
    resolved_at: null,
    created_at: now,
  };
  reports.unshift(record);
  saveLocalDb(db);
  return record;
}

/* ---------------- Admin Dashboard & Operations ---------------- */

export async function getAdminDashboardSummary() {
  const capacity = await getCustomerCapacityStats();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const [pendingApprovals, pendingVerifications, openReports, paidPayments] =
      await Promise.all([
        sb
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("approval_status", "pending")
          .is("deleted_at", null),
        sb
          .from("id_verifications")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        sb
          .from("reports")
          .select("id", { count: "exact", head: true })
          .eq("status", "open"),
        sb.from("payments").select("amount_inr").eq("status", "paid"),
      ]);

    const totalRevenueInr = (paidPayments.data || []).reduce(
      (sum, row) => sum + (row.amount_inr || 0),
      0
    );

    return {
      capacity,
      pendingApprovals: pendingApprovals.count || 0,
      pendingVerifications: pendingVerifications.count || 0,
      openReports: openReports.count || 0,
      totalRevenueInr,
    };
  }

  const db = ensureLocalDb();
  const verifications = getExtendedArray<IdVerificationRecord>(
    db,
    "id_verifications"
  );
  const reports = getExtendedArray<ReportRecord>(db, "reports");
  const totalRevenueInr = (db.payments as PaymentRecord[])
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount_inr, 0);

  return {
    capacity,
    pendingApprovals: (db.profiles as ProfileRecord[]).filter(
      (p) =>
        (p as unknown as { approval_status?: string }).approval_status ===
        "pending"
    ).length,
    pendingVerifications: verifications.filter((v) => v.status === "pending")
      .length,
    openReports: reports.filter((r) => r.status === "open").length,
    totalRevenueInr,
  };
}

export async function listAllMembersForAdmin(page = 1, limit = 25) {
  const offset = (page - 1) * limit;
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, count } = await sb
      .from("profiles")
      .select(
        "id, email, phone, full_name, gender, dob, region, marital_status, approval_status, id_verified, is_active, created_at",
        { count: "exact" }
      )
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);
    return { members: data || [], total: count || 0, page, limit };
  }

  const db = ensureLocalDb();
  const all = (db.profiles as ProfileRecord[]).map(
    ({ password_hash: _, ...rest }) => {
      void _;
      return rest;
    }
  );
  return {
    members: all.slice(offset, offset + limit),
    total: all.length,
    page,
    limit,
  };
}

export async function updateMemberApproval(
  profileId: string,
  status: "approved" | "rejected" | "suspended",
  reason = ""
) {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("profiles")
      .update({ approval_status: status, is_active: status !== "suspended" })
      .eq("id", profileId)
      .select("id, approval_status")
      .maybeSingle();
    await recordAuditLog({
      actorRole: "admin",
      action: `profile_${status}`,
      entityType: "profile",
      entityId: profileId,
      metadata: { reason },
    });
    return data;
  }

  const db = ensureLocalDb();
  const profile = (db.profiles as ProfileRecord[]).find(
    (p) => p.id === profileId
  ) as (ProfileRecord & { approval_status?: string; is_active?: boolean }) | undefined;
  if (!profile) return null;
  profile.approval_status = status;
  profile.is_active = status !== "suspended";
  saveLocalDb(db);
  await recordAuditLog({
    actorRole: "admin",
    action: `profile_${status}`,
    entityType: "profile",
    entityId: profileId,
    metadata: { reason },
  });
  return { id: profile.id, approval_status: status };
}

export async function listSubscriptionsAndPaymentsForAdmin() {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const [subs, pays] = await Promise.all([
      sb
        .from("subscriptions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      sb
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    return {
      subscriptions: (subs.data as SubscriptionRecord[]) || [],
      payments: (pays.data as PaymentRecord[]) || [],
    };
  }
  const db = ensureLocalDb();
  return {
    subscriptions: db.subscriptions as SubscriptionRecord[],
    payments: db.payments as PaymentRecord[],
  };
}
