import { NextResponse, type NextRequest } from "next/server";
import { prisma, type Prisma } from "@formvanta/db";
import { checkQuota, getFieldDefinition, periodKey, type FormSnapshot } from "@formvanta/shared";

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = await prisma.form.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: {
      publishedVersion: true,
      workspace: { include: { subscription: { include: { plan: true } } } },
    },
  });

  if (!form || !form.publishedVersion) {
    return NextResponse.json({ error: "Form is not available." }, { status: 404 });
  }

  const pk = periodKey();
  const plan = form.workspace.subscription?.plan;
  if (plan) {
    const usage = await prisma.usageCounter.findUnique({ where: { workspaceId_periodKey: { workspaceId: form.workspaceId, periodKey: pk } } });
    const quota = checkQuota(usage?.submissionsCount ?? 0, plan.maxMonthlySubmissions);
    if (!quota.allowed) {
      return NextResponse.json({ error: "This form has reached its monthly submission limit." }, { status: 429 });
    }
  }

  const body = (await req.json()) as { answers?: Record<string, unknown> };
  const answers = body.answers ?? {};
  const snapshot = form.publishedVersion.schemaSnapshot as unknown as FormSnapshot;

  // Server-side required check
  const missing: string[] = [];
  for (const field of snapshot.fields) {
    if (!field.isRequired || field.isHidden) continue;
    const val = answers[field.fieldKey];
    const empty =
      val === undefined ||
      val === null ||
      (typeof val === "string" && val.trim() === "") ||
      (Array.isArray(val) && val.length === 0) ||
      (typeof val === "object" && !Array.isArray(val) && Object.values(val as Record<string, unknown>).every((v) => !v));
    if (empty) missing.push(field.label);
  }
  if (missing.length > 0) {
    return NextResponse.json({ error: `Please complete required fields: ${missing.join(", ")}` }, { status: 400 });
  }

  const answerRows = snapshot.fields
    .filter((f) => getFieldDefinition(f.type)?.valueKind !== "none" && answers[f.fieldKey] !== undefined)
    .map((f) => {
      const def = getFieldDefinition(f.type)!;
      const raw = answers[f.fieldKey];
      const textVal =
        typeof raw === "string"
          ? raw
          : typeof raw === "number" || typeof raw === "boolean"
            ? String(raw)
            : Array.isArray(raw)
              ? raw.join(", ")
              : raw && typeof raw === "object"
                ? Object.values(raw as Record<string, unknown>).filter(Boolean).join(" ")
                : null;
      return {
        formId: form.id,
        fieldKey: f.fieldKey,
        fieldType: f.type,
        valueText: textVal,
        valueNumber: def.valueKind === "number" ? Number(raw) || null : null,
        valueBoolean: def.valueKind === "boolean" ? Boolean(raw) : null,
        valueDate: def.valueKind === "date" && typeof raw === "string" && !Number.isNaN(Date.parse(raw)) ? new Date(raw) : null,
        valueJson: typeof raw === "object" && raw !== null ? (raw as Prisma.InputJsonValue) : undefined,
      };
    });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = req.headers.get("user-agent")?.slice(0, 500) ?? null;

  const submission = await prisma.$transaction(async (tx) => {
    const sub = await tx.submission.create({
      data: {
        workspaceId: form.workspaceId,
        formId: form.id,
        formVersionId: form.publishedVersionId,
        status: "COMPLETED",
        answers: answers as Prisma.InputJsonValue,
        metadata: { ip, userAgent },
        submittedAt: new Date(),
        answerRows: { create: answerRows },
      },
    });
    await tx.form.update({
      where: { id: form.id },
      data: { submissionCount: { increment: 1 }, lastSubmissionAt: new Date() },
    });
    await tx.usageCounter.upsert({
      where: { workspaceId_periodKey: { workspaceId: form.workspaceId, periodKey: pk } },
      update: { submissionsCount: { increment: 1 } },
      create: { workspaceId: form.workspaceId, periodKey: pk, submissionsCount: 1 },
    });
    return sub;
  });

  return NextResponse.json({ id: submission.id, message: "Submission received!" }, { status: 201 });
}
