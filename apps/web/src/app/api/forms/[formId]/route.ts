import { NextResponse, type NextRequest } from "next/server";
import { prisma, type Prisma } from "@formvanta/db";
import { formFieldSchema, type FormSnapshot } from "@formvanta/shared";
import { z } from "zod";
import { getCurrentSession } from "@/lib/session";

const saveSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(1000).nullish(),
  layout: z.enum(["CLASSIC", "CARD"]).optional(),
  fields: z.array(formFieldSchema),
  publish: z.boolean().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ formId: string }> }) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { formId } = await params;
  const form = await prisma.form.findFirst({ where: { id: formId, workspaceId: session.workspace.id, deletedAt: null } });
  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  const body = await req.json();
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { title, description, layout, fields, publish } = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    await tx.formField.deleteMany({ where: { formId: form.id } });
    if (fields.length > 0) {
      await tx.formField.createMany({
        data: fields.map((f, idx) => ({
          formId: form.id,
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
      });
    }

    let publishedVersionId = form.publishedVersionId;
    let status = form.status;

    if (publish) {
      const lastVersion = await tx.formVersion.findFirst({
        where: { formId: form.id },
        orderBy: { versionNumber: "desc" },
      });
      const nextVersion = (lastVersion?.versionNumber ?? 0) + 1;
      const snapshot: FormSnapshot = {
        title,
        description: description ?? null,
        layout: layout ?? form.layout,
        fields,
        conditions: [],
        settings: (form.settings as Record<string, unknown>) ?? {},
        themeTokens: {},
      };
      const version = await tx.formVersion.create({
        data: {
          formId: form.id,
          versionNumber: nextVersion,
          schemaSnapshot: snapshot as unknown as Prisma.InputJsonValue,
          publishedById: session.user.id,
        },
      });
      publishedVersionId = version.id;
      status = "PUBLISHED";
    }

    return tx.form.update({
      where: { id: form.id },
      data: {
        title,
        description: description ?? null,
        layout: layout ?? form.layout,
        status,
        publishedVersionId,
      },
    });
  });

  return NextResponse.json({ form: updated });
}
