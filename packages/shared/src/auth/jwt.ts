/**
 * Edge-compatible session token helpers (used by Next.js middleware in both
 * the client and admin apps). Tokens are HS256 JWTs signed with AUTH_SECRET.
 * The `sid` claim references a row in the `sessions` table so sessions can be
 * revoked server-side.
 */
import { SignJWT, jwtVerify } from "jose";

export const CLIENT_SESSION_COOKIE = "fv_session";
export const ADMIN_SESSION_COOKIE = "fv_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  sub: string; // user id
  sid: string; // session id
  ws?: string; // active workspace id
  role?: string; // platform role
  scope: "client" | "admin";
}

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set and at least 32 characters long");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload, ttlSeconds: number): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("formvanta")
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttlSeconds)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { issuer: "formvanta" });
    if (typeof payload.sub !== "string" || typeof payload.sid !== "string") return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
