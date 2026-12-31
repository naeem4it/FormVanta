import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@formvanta/db";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  sha256Hex,
  signSessionToken,
  verifySessionToken,
} from "@formvanta/shared/auth";

export async function createAdminSession(userId: string) {
  const sid = crypto.randomUUID();
  const token = await signSessionToken(
    { sub: userId, sid, role: "SUPER_ADMIN", scope: "admin" },
    ADMIN_SESSION_TTL_SECONDS,
  );
  const h = await headers();
  await prisma.session.create({
    data: {
      id: sid,
      userId,
      tokenHash: await sha256Hex(token),
      ipAddress: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
      expiresAt: new Date(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000),
    },
  });
  await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });

  const jar = await cookies();
  jar.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
}

export async function destroyAdminSession() {
  const jar = await cookies();
  const payload = await verifySessionToken(jar.get(ADMIN_SESSION_COOKIE)?.value);
  if (payload) await prisma.session.deleteMany({ where: { id: payload.sid } });
  jar.delete({ name: ADMIN_SESSION_COOKIE, path: "/admin" });
}

export const getAdminSession = cache(async () => {
  const jar = await cookies();
  const payload = await verifySessionToken(jar.get(ADMIN_SESSION_COOKIE)?.value);
  if (!payload || payload.scope !== "admin") return null;

  const session = await prisma.session.findUnique({
    where: { id: payload.sid },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  if (session.user.isSuspended || session.user.deletedAt) return null;
  if (session.user.platformRole !== "SUPER_ADMIN") return null;

  return { user: session.user, sessionId: session.id };
});

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/login");
  return session;
}
