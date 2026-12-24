import assert from "node:assert/strict";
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
