import { prisma, type Prisma } from "@formvanta/db";
import { periodKey, slugify, shortId } from "@formvanta/shared";

/**
 * Creates a user together with their Personal workspace, OWNER membership,
 * Starter subscription and the current usage counter — atomically.
 */
export async function createUserWithWorkspace(input: {
  email: string;
  name: string;
  passwordHash?: string | null;
  avatarUrl?: string | null;
  emailVerified?: boolean;
  oauth?: { provider: string; providerAccountId: string; accessToken?: string; refreshToken?: string };
}) {
  const starter = await prisma.plan.findUnique({ where: { code: "STARTER" } });
  if (!starter) throw new Error("Plans are not seeded. Run `npm run db:seed`.");

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: input.passwordHash ?? null,
        avatarUrl: input.avatarUrl ?? null,
        emailVerifiedAt: input.emailVerified ? new Date() : null,
        accounts: input.oauth ? { create: input.oauth } : undefined,
      },
    });
    const workspace = await tx.workspace.create({
      data: {
        name: `${input.name.split(" ")[0]}'s Workspace`,
        slug: `${slugify(input.name) || "workspace"}-${shortId(6)}`,
        type: "PERSONAL",
        members: { create: { userId: user.id, role: "OWNER" } },
        subscription: { create: { planId: starter.id } },
        usageCounters: { create: { periodKey: periodKey() } },
      },
    });
    await tx.auditLog.create({
      data: { workspaceId: workspace.id, actorId: user.id, action: "user.registered", entityType: "user", entityId: user.id },
    });
    return { user, workspace };
  });
}
