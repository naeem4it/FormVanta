"use server";

import { revalidatePath } from "next/cache";
import { prisma, type PlanCode, type PlatformRole } from "@formvanta/db";
import { requireAdmin } from "@/lib/admin-session";

export async function toggleUserSuspensionAction(userId: string) {
  const admin = await requireAdmin();
  if (admin.user.id === userId) return; // Prevent self-suspension
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return;

  await prisma.user.update({ where: { id: userId }, data: { isSuspended: !target.isSuspended } });
  await prisma.auditLog.create({
    data: {
      actorId: admin.user.id,
      action: target.isSuspended ? "admin.user.unsuspended" : "admin.user.suspended",
      entityType: "user",
      entityId: userId,
    },
  });
  revalidatePath("/users");
}

export async function updateUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "USER") as PlatformRole;
  if (!userId || admin.user.id === userId) return;

  await prisma.user.update({ where: { id: userId }, data: { platformRole: role } });
  await prisma.auditLog.create({
    data: {
      actorId: admin.user.id,
      action: "admin.user.role_updated",
      entityType: "user",
      entityId: userId,
      changes: { role },
    },
  });
  revalidatePath("/users");
}

export async function updateWorkspacePlanAction(formData: FormData) {
  const admin = await requireAdmin();
  const workspaceId = String(formData.get("workspaceId") ?? "");
  const planCode = String(formData.get("planCode") ?? "STARTER") as PlanCode;
  if (!workspaceId) return;

  const plan = await prisma.plan.findUnique({ where: { code: planCode } });
  if (!plan) return;

  await prisma.subscription.upsert({
    where: { workspaceId },
    update: { planId: plan.id, status: "ACTIVE" },
    create: { workspaceId, planId: plan.id, status: "ACTIVE" },
  });
  await prisma.auditLog.create({
    data: {
      workspaceId,
      actorId: admin.user.id,
      action: "admin.workspace.plan_changed",
      entityType: "workspace",
      entityId: workspaceId,
      changes: { planCode },
    },
  });
  revalidatePath("/workspaces");
}

export async function updatePlanQuotasAction(formData: FormData) {
  const admin = await requireAdmin();
  const planId = String(formData.get("planId") ?? "");
  const priceMonthlyDollars = Number(formData.get("priceMonthly") ?? 0);
  const maxForms = Number(formData.get("maxForms") ?? 5);
  const maxMonthlySubmissions = Number(formData.get("maxMonthlySubmissions") ?? 100);
  const maxMonthlyViews = Number(formData.get("maxMonthlyViews") ?? 1000);
  if (!planId) return;

  await prisma.plan.update({
    where: { id: planId },
    data: {
      priceMonthlyCents: Math.max(0, Math.round(priceMonthlyDollars * 100)),
      maxForms: Math.max(1, maxForms),
      maxMonthlySubmissions: Math.max(1, maxMonthlySubmissions),
      maxMonthlyViews: Math.max(1, maxMonthlyViews),
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.user.id,
      action: "admin.plan.updated",
      entityType: "plan",
      entityId: planId,
      changes: { priceMonthlyDollars, maxForms, maxMonthlySubmissions, maxMonthlyViews },
    },
  });
  revalidatePath("/plans");
}

export async function toggleTemplateFlagAction(templateId: string, field: "isPublished" | "isFeatured") {
  const admin = await requireAdmin();
  const tpl = await prisma.formTemplate.findUnique({ where: { id: templateId } });
  if (!tpl) return;

  await prisma.formTemplate.update({
    where: { id: templateId },
    data: { [field]: !tpl[field] },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.user.id,
      action: `admin.template.${field}_toggled`,
      entityType: "form_template",
      entityId: templateId,
      changes: { [field]: !tpl[field] },
    },
  });
  revalidatePath("/templates");
}
