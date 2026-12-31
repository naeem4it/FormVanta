"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma, type Prisma } from "@formvanta/db";
import {
  checkQuota,
  createFormSchema,
  FIELD_REGISTRY,
  makeFieldKey,
  shortId,
  slugify,
  type FormFieldInput,
  type FormSnapshot,
} from "@formvanta/shared";
import { requireSession } from "@/lib/rbac";

export async function createFormAction(formData: FormData) {
  const session = await requireSession("EDITOR");
  const parsed = createFormSchema.safeParse({
    title: String(formData.get("title") ?? "Untitled Form"),
    layout: String(formData.get("layout") ?? "CLASSIC"),
    folderId: formData.get("folderId") ? String(formData.get("folderId")) : null,
    templateSlug: formData.get("templateSlug") ? String(formData.get("templateSlug")) : null,
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid form data");

  const plan = session.workspace.subscription?.plan;
  if (plan) {
    const activeForms = await prisma.form.count({
      where: { workspaceId: session.workspace.id, deletedAt: null, status: { not: "ARCHIVED" } },
    });
    const quota = checkQuota(activeForms, plan.maxForms);
    if (!quota.allowed) {
      throw new Error(`Form limit reached (${quota.limit} forms on ${plan.name} plan). Upgrade to create more.`);
    }
  }

  let initialFields: FormFieldInput[] = [
    {
      fieldKey: makeFieldKey(1, parsed.data.title),
      type: "HEADING",
      pageIndex: 0,
      sortOrder: 0,
      label: parsed.data.title,
      isRequired: false,
      isHidden: false,
      isReadonly: false,
      config: FIELD_REGISTRY.HEADING.defaultConfig,
    },
    {
      fieldKey: makeFieldKey(2, "Full Name"),
      type: "FULL_NAME",
      pageIndex: 0,
      sortOrder: 1,
      label: "Full Name",
      isRequired: true,
      isHidden: false,
      isReadonly: false,
      config: FIELD_REGISTRY.FULL_NAME.defaultConfig,
    },
    {
      fieldKey: makeFieldKey(3, "Email"),
      type: "EMAIL",
      pageIndex: 0,
      sortOrder: 2,
      label: "Email",
      isRequired: true,
      isHidden: false,
      isReadonly: false,
      config: FIELD_REGISTRY.EMAIL.defaultConfig,
    },
    {
      fieldKey: makeFieldKey(4, "Submit"),
      type: "SUBMIT",
      pageIndex: 0,
      sortOrder: 3,
      label: "Submit",
      isRequired: false,
      isHidden: false,
      isReadonly: false,
      config: FIELD_REGISTRY.SUBMIT.defaultConfig,
    },
  ];

  let formTitle = parsed.data.title;
  if (parsed.data.templateSlug) {
    const template = await prisma.formTemplate.findUnique({ where: { slug: parsed.data.templateSlug } });
    if (template) {
      const snap = template.schemaSnapshot as unknown as FormSnapshot;
      if (snap?.fields?.length) initialFields = snap.fields;
      if (!formData.get("title")) formTitle = template.title;
      await prisma.formTemplate.update({ where: { id: template.id }, data: { usageCount: { increment: 1 } } });
    }
  }

  const slug = `${slugify(formTitle) || "form"}-${shortId(6)}`;
  const form = await prisma.form.create({
    data: {
      workspaceId: session.workspace.id,
      folderId: parsed.data.folderId ?? null,
      createdById: session.user.id,
      title: formTitle,
      slug,
      layout: parsed.data.layout,
      status: "DRAFT",
      settings: { thankYou: { type: "MESSAGE", message: "Thank you! Your submission has been received." } },
      fields: {
        create: initialFields.map((f, idx) => ({
          fieldKey: f.fieldKey,
          type: f.type,
          pageIndex: f.pageIndex ?? 0,
          sortOrder: idx,
          label: f.label,
          sublabel: f.sublabel ?? null,
          placeholder: f.placeholder ?? null,
          isRequired: f.isRequired ?? false,
          isHidden: f.isHidden ?? false,
          isReadonly: f.isReadonly ?? false,
          config: (f.config ?? {}) as Prisma.InputJsonValue,
        })),
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      workspaceId: session.workspace.id,
      actorId: session.user.id,
      action: "form.created",
      entityType: "form",
      entityId: form.id,
      changes: { title: form.title, templateSlug: parsed.data.templateSlug },
    },
  });

  redirect(`/builder/${form.id}`);
}

export async function createFolderAction(formData: FormData) {
  const session = await requireSession("EDITOR");
  const name = String(formData.get("name") ?? "").trim();
  const color = String(formData.get("color") ?? "#5B3DF5").trim();
  if (!name) return;

  await prisma.folder.create({
    data: { workspaceId: session.workspace.id, name: name.slice(0, 60), color },
  });
  revalidatePath("/dashboard");
}

export async function toggleFavoriteAction(formId: string) {
  const session = await requireSession("EDITOR");
  const form = await prisma.form.findFirst({ where: { id: formId, workspaceId: session.workspace.id } });
  if (!form) return;
  await prisma.form.update({ where: { id: form.id }, data: { isFavorite: !form.isFavorite } });
  revalidatePath("/dashboard");
}

export async function cloneFormAction(formId: string) {
  const session = await requireSession("EDITOR");
  const original = await prisma.form.findFirst({
    where: { id: formId, workspaceId: session.workspace.id, deletedAt: null },
    include: { fields: { orderBy: { sortOrder: "asc" } }, conditions: true },
  });
  if (!original) return;

  const copyTitle = `${original.title} (Copy)`;
  const slug = `${slugify(copyTitle) || "form"}-${shortId(6)}`;
  await prisma.form.create({
    data: {
      workspaceId: session.workspace.id,
      folderId: original.folderId,
      createdById: session.user.id,
      title: copyTitle,
      description: original.description,
      slug,
      layout: original.layout,
      status: "DRAFT",
      themeId: original.themeId,
      settings: original.settings as Prisma.InputJsonValue,
      fields: {
        create: original.fields.map((f) => ({
          fieldKey: f.fieldKey,
          type: f.type,
          pageIndex: f.pageIndex,
          sortOrder: f.sortOrder,
          label: f.label,
          sublabel: f.sublabel,
          placeholder: f.placeholder,
          isRequired: f.isRequired,
          isHidden: f.isHidden,
          isReadonly: f.isReadonly,
          config: f.config as Prisma.InputJsonValue,
        })),
      },
      conditions: {
        create: original.conditions.map((c) => ({
          name: c.name,
          type: c.type,
          matchType: c.matchType,
          rules: c.rules as Prisma.InputJsonValue,
          actions: c.actions as Prisma.InputJsonValue,
          priority: c.priority,
          isEnabled: c.isEnabled,
        })),
      },
    },
  });
  revalidatePath("/dashboard");
}

export async function updateFormStatusAction(formId: string, status: "DRAFT" | "PUBLISHED" | "DISABLED" | "ARCHIVED") {
  const session = await requireSession("EDITOR");
  await prisma.form.updateMany({
    where: { id: formId, workspaceId: session.workspace.id },
    data: { status },
  });
  revalidatePath("/dashboard");
}

export async function trashFormAction(formId: string) {
  const session = await requireSession("EDITOR");
  await prisma.form.updateMany({
    where: { id: formId, workspaceId: session.workspace.id },
    data: { deletedAt: new Date() },
  });
  revalidatePath("/dashboard");
}

export async function restoreFormAction(formId: string) {
  const session = await requireSession("EDITOR");
  await prisma.form.updateMany({
    where: { id: formId, workspaceId: session.workspace.id },
    data: { deletedAt: null },
  });
  revalidatePath("/dashboard");
}
