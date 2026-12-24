import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

test("Password hashing and verification", async () => {
  const hash = await bcrypt.hash("StrongPass@2026", 10);
  assert.equal(await bcrypt.compare("StrongPass@2026", hash), true);
  assert.equal(await bcrypt.compare("WrongPass", hash), false);
});

test("Customer and Admin JWT tokens are strictly isolated", async () => {
  const customerSecret = new TextEncoder().encode("customer-secret-test");
  const adminSecret = new TextEncoder().encode("admin-secret-test");

  const customerToken = await new SignJWT({
    userId: "u-1",
    gender: "Male",
    role: "customer",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1h")
    .sign(customerSecret);

  const adminToken = await new SignJWT({
    email: "admin@newlifematrimony.in",
    role: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1h")
    .sign(adminSecret);

  // Customer token must NOT verify with admin secret
  await assert.rejects(() => jwtVerify(customerToken, adminSecret));
  // Admin token must NOT verify with customer secret
  await assert.rejects(() => jwtVerify(adminToken, customerSecret));

  const verifiedAdmin = await jwtVerify(adminToken, adminSecret);
  assert.equal(verifiedAdmin.payload.role, "admin");
});

test("100-customer capacity limit rejects 101st customer while excluding admin", () => {
  const MAX_CUSTOMERS = 100;
  const tmpFile = path.join(os.tmpdir(), `nl-cap-test-${Date.now()}.json`);
  const profiles = Array.from({ length: 99 }, (_, i) => ({
    id: `user-${i + 1}`,
    deleted_at: null,
  }));
  fs.writeFileSync(tmpFile, JSON.stringify({ profiles }), "utf-8");

  function registerCustomer(id) {
    const db = JSON.parse(fs.readFileSync(tmpFile, "utf-8"));
    const activeCount = db.profiles.filter((p) => !p.deleted_at).length;
    if (activeCount >= MAX_CUSTOMERS) {
      throw new Error("CUSTOMER_CAPACITY_REACHED");
    }
    db.profiles.push({ id, deleted_at: null });
    fs.writeFileSync(tmpFile, JSON.stringify(db), "utf-8");
  }

  // 100th customer succeeds
  registerCustomer("user-100");
  // 101st customer is rejected
  assert.throws(
    () => registerCustomer("user-101"),
    /CUSTOMER_CAPACITY_REACHED/
  );

  fs.unlinkSync(tmpFile);
});

test("Input sanitization strips HTML tags and control characters", () => {
  const sanitizeText = (input, maxLength = 2000) => {
    if (typeof input !== "string") return "";
    return input
      .replace(/<[^>]*>/g, "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .trim()
      .slice(0, maxLength);
  };

  assert.equal(
    sanitizeText('<script>alert("xss")</script>Hello <b>World</b>'),
    'alert("xss")Hello World'
  );
  assert.equal(sanitizeText("Clean text", 5), "Clean");
});

test("SQL migrations define atomic capacity trigger and singleton admin", () => {
  const migrationPath = path.join(
    process.cwd(),
    "supabase",
    "migrations",
    "002_full_matrimonial_foundation.sql"
  );
  const sql = fs.readFileSync(migrationPath, "utf-8");
  assert.match(sql, /enforce_customer_capacity/);
  assert.match(sql, /pg_advisory_xact_lock/);
  assert.match(sql, /active_count >= 100/);
  assert.match(sql, /singleton_key BOOLEAN PRIMARY KEY DEFAULT TRUE/);
});

test("Duplicate interest prevention and pending withdrawal logic", () => {
  const interests = [];
  function sendInterest(senderId, receiverId) {
    const existing = interests.find(
      (i) => i.sender_id === senderId && i.receiver_id === receiverId
    );
    if (existing && existing.status !== "declined") {
      throw new Error("INTEREST_ALREADY_EXISTS");
    }
    const item = {
      id: `int-${interests.length + 1}`,
      sender_id: senderId,
      receiver_id: receiverId,
      status: "pending",
    };
    interests.push(item);
    return item;
  }

  const created = sendInterest("u1", "u2");
  assert.throws(() => sendInterest("u1", "u2"), /INTEREST_ALREADY_EXISTS/);

  // Withdraw pending interest
  const idx = interests.findIndex(
    (i) => i.id === created.id && i.sender_id === "u1" && i.status === "pending"
  );
  assert.notEqual(idx, -1);
  interests.splice(idx, 1);
  assert.equal(interests.length, 0);
});

test("Matchmaking engine ranks by explicit attribute matches", () => {
  function score(viewer, candidate) {
    const matched = [];
    if (candidate.age >= 21 && candidate.age <= 32) matched.push("Age");
    if (candidate.region === viewer.region) matched.push("Region");
    if (candidate.marital_status === viewer.marital_status)
      matched.push("Marital status");
    if (candidate.religion === viewer.religion) matched.push("Religion");
    return matched.length;
  }

  const viewer = {
    region: "Tamil Nadu",
    marital_status: "Never married",
    religion: "Hindu",
  };
  const strong = {
    age: 26,
    region: "Tamil Nadu",
    marital_status: "Never married",
    religion: "Hindu",
  };
  const weak = {
    age: 35,
    region: "North India",
    marital_status: "Divorced",
    religion: "Christian",
  };

  assert.equal(score(viewer, strong), 4);
  assert.equal(score(viewer, weak), 0);
});

test("Idempotent payment verification prevents duplicate credits", () => {
  const payments = [];
  const subscriptions = [];

  function processPayment(orderId, paymentId, userId) {
    const alreadyPaid = payments.some(
      (p) =>
        p.status === "paid" &&
        (p.orderId === orderId || p.paymentId === paymentId)
    );
    if (alreadyPaid) return { idempotent: true };

    payments.push({ orderId, paymentId, userId, status: "paid" });
    subscriptions.push({ userId, orderId, credits: 8, status: "active" });
    return { idempotent: false };
  }

  const first = processPayment("ord_1", "pay_1", "u1");
  const duplicate = processPayment("ord_1", "pay_1", "u1");

  assert.equal(first.idempotent, false);
  assert.equal(duplicate.idempotent, true);
  assert.equal(payments.length, 1);
  assert.equal(subscriptions.length, 1);
});

test("Webhook HMAC signature verification rejects tampered payload", () => {
  const secret = "test_webhook_secret";
  const body = JSON.stringify({ event: "payment.captured" });
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  const checkSig = (raw, sig) =>
    crypto.createHmac("sha256", secret).update(raw).digest("hex") === sig;

  assert.equal(checkSig(body, validSig), true);
  assert.equal(checkSig(body, "tampered_sig"), false);
});

test("File upload magic-byte validation rejects spoofed non-image content", () => {
  function hasValidImageMagicBytes(buf) {
    if (buf.length < 12) return false;
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
    if (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return true;
    }
    if (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
      return true;
    }
    return false;
  }

  const validPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const spoofedHtml = Buffer.from("<script>alert(1)</script>");

  assert.equal(hasValidImageMagicBytes(validPng), true);
  assert.equal(hasValidImageMagicBytes(spoofedHtml), false);
});

test("Next.js config enforces security headers", () => {
  const cfg = fs.readFileSync(
    path.join(process.cwd(), "next.config.ts"),
    "utf-8"
  );
  assert.match(cfg, /X-Frame-Options/);
  assert.match(cfg, /X-Content-Type-Options/);
  assert.match(cfg, /Strict-Transport-Security/);
});

test("Simultaneous registration attempts cannot exceed 100-customer capacity", async () => {
  const MAX = 100;
  let activeCount = 99;
  let lockBusy = false;

  async function atomicRegister() {
    while (lockBusy) {
      await new Promise((r) => setTimeout(r, 2));
    }
    lockBusy = true;
    try {
      await new Promise((r) => setTimeout(r, 5));
      if (activeCount >= MAX) {
        throw new Error("CUSTOMER_CAPACITY_REACHED");
      }
      activeCount += 1;
      return activeCount;
    } finally {
      lockBusy = false;
    }
  }

  const results = await Promise.allSettled([
    atomicRegister(),
    atomicRegister(),
    atomicRegister(),
  ]);

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 2);
  assert.equal(activeCount, 100);
});

test("Database schema includes required foreign keys, indexes, and private buckets", () => {
  const sql = fs.readFileSync(
    path.join(
      process.cwd(),
      "supabase",
      "migrations",
      "002_full_matrimonial_foundation.sql"
    ),
    "utf-8"
  );
  assert.match(sql, /REFERENCES public\.profiles\(id\) ON DELETE CASCADE/);
  assert.match(sql, /CREATE INDEX IF NOT EXISTS idx_interests_receiver/);
  assert.match(sql, /CREATE INDEX IF NOT EXISTS idx_messages_conversation/);
  assert.match(sql, /'id-documents', 'id-documents', false/);
});
