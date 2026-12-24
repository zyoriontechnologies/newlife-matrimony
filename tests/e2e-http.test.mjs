import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import test from "node:test";

const PORT = 3199;
const BASE = `http://127.0.0.1:${PORT}`;

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Next.js server did not start in time");
}

test("Full E2E HTTP Suite: Public pages, Customer Journey, Privacy & Admin Guard", async (t) => {
  const server = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "start", "-p", String(PORT)],
    {
      cwd: process.cwd(),
      stdio: "ignore",
      shell: process.platform === "win32",
    }
  );

  t.after(() => {
    server.kill();
  });

  await waitForServer(`${BASE}/`);

  // 1. Public pages return HTTP 200
  for (const route of [
    "/",
    "/about",
    "/how-it-works",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/plans",
    "/login",
    "/register",
    "/admin/login",
  ]) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
  }

  // 2. Security headers & Health endpoint
  const homeRes = await fetch(`${BASE}/`);
  assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
  assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");

  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.ok, true);
  assert.equal(healthData.database.connected, true);

  // 3. Admin API rejects unauthenticated requests
  const adminUnauth = await fetch(`${BASE}/api/admin/dashboard`);
  assert.equal(adminUnauth.status, 401);

  // 4. Register new customer (enforces age >= 21 for Male)
  const unique = Date.now();
  const underAgeRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `young.${unique}@example.com`,
      phone: `99900${String(unique).slice(-5)}`,
      whatsapp: `99900${String(unique).slice(-5)}`,
      password: "Password@123",
      full_name: "Underage Test",
      gender: "Male",
      dob: "2010-01-01",
      marital_status: "Never married",
      region: "Tamil Nadu",
      religion: "Hindu",
      caste: "Test",
      education: "B.E",
      occupation: "Student",
    }),
  });
  assert.equal(underAgeRes.status, 400);

  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `qa.${unique}@example.com`,
      phone: `98800${String(unique).slice(-5)}`,
      whatsapp: `98800${String(unique).slice(-5)}`,
      password: "Password@123",
      full_name: "QA Test Groom",
      gender: "Male",
      dob: "1995-05-15",
      marital_status: "Never married",
      region: "Tamil Nadu",
      religion: "Hindu",
      caste: "Iyer",
      education: "M.Tech",
      occupation: "Engineer",
      consentAccepted: true,
    }),
  });
  assert.equal(regRes.status, 201);
  const setCookie = regRes.headers.get("set-cookie");
  assert.ok(setCookie, "Expected session cookie on registration");
  const cookieHeader = setCookie.split(";")[0];

  // 5. Customer cannot access Admin API
  const custAdminRes = await fetch(`${BASE}/api/admin/dashboard`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(custAdminRes.status, 401);

  // 6. Register temporary Female profile so opposite-gender discovery & engagement work even on fresh DB
  const femRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `qa.f.${unique}@example.com`,
      phone: `97700${String(unique).slice(-5)}`,
      whatsapp: `97700${String(unique).slice(-5)}`,
      password: "Password@123",
      full_name: "QA Test Bride",
      gender: "Female",
      dob: "1997-08-20",
      marital_status: "Never married",
      region: "Tamil Nadu",
      religion: "Hindu",
      caste: "Iyer",
      education: "MBA",
      occupation: "Analyst",
      consentAccepted: true,
    }),
  });
  assert.equal(femRes.status, 201);
  const femCookie = femRes.headers.get("set-cookie").split(";")[0];

  // 7. Browse opposite-gender profiles (Male sees only Female, contact details stripped)
  const browseRes = await fetch(`${BASE}/api/profiles`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(browseRes.status, 200);
  const browseData = await browseRes.json();
  assert.ok(browseData.profiles.length > 0);
  for (const p of browseData.profiles) {
    assert.equal(p.gender, "Female");
    assert.equal(p.contact, undefined);
  }

  const targetId = browseData.profiles[0].id;

  // 7. Send interest & verify duplicate prevention (409)
  const int1 = await fetch(`${BASE}/api/interests`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ receiverId: targetId }),
  });
  assert.equal(int1.status, 201);

  const intDup = await fetch(`${BASE}/api/interests`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ receiverId: targetId }),
  });
  assert.equal(intDup.status, 409);

  // 8. Shortlist toggle (isolated to Groom only, NOT visible in Bride's shortlist)
  const shortRes = await fetch(`${BASE}/api/shortlists`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ targetProfileId: targetId }),
  });
  assert.equal(shortRes.status, 200);
  const shortData = await shortRes.json();
  assert.equal(shortData.shortlisted, true);

  const femShortRes = await fetch(`${BASE}/api/shortlists`, {
    headers: { Cookie: femCookie },
  });
  const femShortData = await femShortRes.json();
  assert.equal(femShortData.shortlists.length, 0);

  // Interests visible on both sides with profile names
  const femIntRes = await fetch(`${BASE}/api/interests`, {
    headers: { Cookie: femCookie },
  });
  const femIntData = await femIntRes.json();
  assert.ok(femIntData.interests.length > 0);
  assert.equal(femIntData.interests[0].senderProfile.full_name, "QA Test Groom");

  // 9. Matching engine
  const matchRes = await fetch(`${BASE}/api/matches`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(matchRes.status, 200);
  const matchData = await matchRes.json();
  assert.ok(Array.isArray(matchData.matches));

  // 9b. Messaging requires paid unlock first (403 before unlock, 201 after Silver test payment)
  const lockedMsgRes = await fetch(`${BASE}/api/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ receiverId: targetId, body: "Should be blocked" }),
  });
  assert.equal(lockedMsgRes.status, 403);

  const silverOrderRes = await fetch(`${BASE}/api/payments/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ planCode: "silver", targetProfileId: targetId }),
  });
  assert.equal(silverOrderRes.status, 200);
  const silverOrder = await silverOrderRes.json();

  const silverVerifyRes = await fetch(`${BASE}/api/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({
      planCode: "silver",
      targetProfileId: targetId,
      razorpay_order_id: silverOrder.orderId,
      razorpay_payment_id: `pay_test_${unique}`,
      testMode: true,
    }),
  });
  assert.equal(silverVerifyRes.status, 200);

  const unlockedMsgRes = await fetch(`${BASE}/api/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ receiverId: targetId, body: "Hello after unlock" }),
  });
  assert.equal(unlockedMsgRes.status, 201);
  const unlockedMsgData = await unlockedMsgRes.json();
  const convId = unlockedMsgData.conversation.id;

  const femMsgsRes = await fetch(`${BASE}/api/messages?conversationId=${convId}`, {
    headers: { Cookie: femCookie },
  });
  const femMsgsData = await femMsgsRes.json();
  assert.equal(femMsgsData.messages.length, 1);
  assert.equal(femMsgsData.messages[0].body, "Hello after unlock");

  // 10. Dynamic plans & Data Export (DPDP)
  const plansRes = await fetch(`${BASE}/api/plans`);
  assert.equal(plansRes.status, 200);
  const plansData = await plansRes.json();
  assert.equal(plansData.plans.length, 4);

  const exportRes = await fetch(`${BASE}/api/profiles/me/export`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(exportRes.status, 200);
  const exportData = await exportRes.json();
  assert.equal(exportData.profile.password_hash, undefined);

  // 11. Deactivate / delete both test QA accounts
  const delRes = await fetch(`${BASE}/api/profiles/me`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delRes.status, 200);

  const delFemRes = await fetch(`${BASE}/api/profiles/me`, {
    method: "DELETE",
    headers: { Cookie: femCookie },
  });
  assert.equal(delFemRes.status, 200);
});
