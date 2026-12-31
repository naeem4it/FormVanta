import { cookies, headers } from "next/headers";
import { cache } from "react";
import { prisma } from "@formvanta/db";
import {
  CLIENT_SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  sha256Hex,
  signSessionToken,
  verifySessionToken,
} from "@formvanta/shared/auth";

/** Create a DB-backed session and set the signed cookie. */
export async function createSession(userId: string, workspaceId: string) {
  const sid = crypto.randomUUID();
  const token = await signSessionToken({ sub: userId, sid, ws: workspaceId, scope: "client" }, SESSION_TTL_SECONDS);
  const h = await headers();
  await prisma.session.create({
    data: {
      id: sid,
      userId,
      tokenHash: await sha256Hex(token),
      ipAddress: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
      expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),
    },
  });
  await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });

  const jar = await cookies();
  jar.set(CLIENT_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const payload = await verifySessionToken(jar.get(CLIENT_SESSION_COOKIE)?.value);
  if (payload) await prisma.session.deleteMany({ where: { id: payload.sid } });
  jar.delete(CLIENT_SESSION_COOKIE);
}

/** Resolve the authenticated user + active workspace (memoised per request). */
export const getCurrentSession = cache(async () => {
  const jar = await cookies();
  const payload = await verifySessionToken(jar.get(CLIENT_SESSION_COOKIE)?.value);
  if (!payload || payload.scope !== "client") return null;

  const session = await prisma.session.findUnique({
    where: { id: payload.sid },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  const user = session.user;
  if (user.isSuspended || user.deletedAt) return null;

  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id, workspace: { deletedAt: null } },
    include: { workspace: { include: { subscription: { include: { plan: true } } } } },
    orderBy: { joinedAt: "asc" },
  });
  const membership = memberships.find((m) => m.workspaceId === payload.ws) ?? memberships[0];
  if (!membership) return null;

  return { user, membership, workspace: membership.workspace, memberships };
});

export type CurrentSession = NonNullable<Awaited<ReturnType<typeof getCurrentSession>>>;
