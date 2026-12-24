import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "newlife_session";
export const ADMIN_COOKIE_NAME = "newlife_admin_session";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "newlife-matrimony-local-dev-secret-key-2026";
  return new TextEncoder().encode(secret);
}

function getAdminSecretKey(): Uint8Array {
  const secret =
    process.env.ADMIN_AUTH_SECRET ||
    `${process.env.AUTH_SECRET || "newlife-matrimony-local-dev"}-admin-isolated`;
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: {
  userId: string;
  gender: string;
}): Promise<string> {
  return new SignJWT({ ...payload, role: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<{ userId: string; gender: string; role: "customer" } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "string" &&
      typeof payload.gender === "string"
    ) {
      return {
        userId: payload.userId,
        gender: payload.gender,
        role: "customer",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<{
  userId: string;
  gender: string;
  role: "customer";
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function signAdminSessionToken(email: string): Promise<string> {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getAdminSecretKey());
}

export async function verifyAdminSessionToken(
  token: string
): Promise<{ email: string; role: "admin" } | null> {
  try {
    const { payload } = await jwtVerify(token, getAdminSecretKey());
    if (payload.role === "admin" && typeof payload.email === "string") {
      return { email: payload.email, role: "admin" };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{
  email: string;
  role: "admin";
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

/**
 * Single designated administrator verification.
 * Reads ADMIN_EMAIL and ADMIN_PASSWORD_HASH (bcrypt) from environment variables.
 */
export async function verifySingleAdminCredentials(
  email: string,
  password: string
): Promise<{ valid: boolean; configured: boolean; adminEmail?: string }> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  if (!adminEmail || !adminHash) {
    return { valid: false, configured: false };
  }

  if (email.trim().toLowerCase() !== adminEmail) {
    return { valid: false, configured: true };
  }

  const ok = await verifyPassword(password, adminHash);
  return { valid: ok, configured: true, adminEmail };
}
