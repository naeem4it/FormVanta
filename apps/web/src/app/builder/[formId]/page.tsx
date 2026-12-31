import { notFound } from "next/navigation";
import { prisma } from "@formvanta/db";
import type { FormFieldInput } from "@formvanta/shared";
import { requireSession } from "@/lib/rbac";
import { APP_URL } from "@/lib/utils";
import { FormBuilderClient } from "@/components/builder/FormBuilderClient";

export const dynamic = "force-dynamic";

export default async function BuilderPage({ params }: { params: Promise<{ formId: string }> }) {
  const session = await requireSession("EDITOR");
  const { formId } = await params;

  const form = await prisma.form.findFirst({
    where: { id: formId, workspaceId: session.workspace.id, deletedAt: null },
    include: { fields: { orderBy: [{ pageIndex: "asc" }, { sortOrder: "asc" }] } },
  });

  if (!form) notFound();

  const initialFields: FormFieldInput[] = form.fields.map((f) => ({
    id: f.id,
    fieldKey: f.fieldKey,
    type: f.type as FormFieldInput["type"],
    pageIndex: f.pageIndex,
    sortOrder: f.sortOrder,
    label: f.label,
    sublabel: f.sublabel,
    placeholder: f.placeholder,
    isRequired: f.isRequired,
    isHidden: f.isHidden,
    isReadonly: f.isReadonly,
    config: (f.config as Record<string, unknown>) ?? {},
  }));

  return (
    <FormBuilderClient
      form={{
        id: form.id,
        title: form.title,
        description: form.description,
        slug: form.slug,
        layout: form.layout,
        status: form.status,
      }}
      initialFields={initialFields}
      appUrl={APP_URL}
    />
  );
}
