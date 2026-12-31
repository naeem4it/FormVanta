import { notFound } from "next/navigation";
import { prisma } from "@formvanta/db";
import type { FormSnapshot } from "@formvanta/shared";
import { PublicFormRenderer } from "@/components/renderer/PublicFormRenderer";
import { Logo } from "@/components/brand/Logo";

export const dynamic = "force-dynamic";

export default async function PublicFormPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = await prisma.form.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: { publishedVersion: true },
  });

  if (!form || !form.publishedVersion) notFound();

  await prisma.form.update({ where: { id: form.id }, data: { viewCount: { increment: 1 } } });
  const snapshot = form.publishedVersion.schemaSnapshot as unknown as FormSnapshot;

  return (
    <div className="min-h-screen bg-surface px-4 py-12">
      <PublicFormRenderer slug={form.slug} snapshot={snapshot} />
      <div className="mt-8 flex justify-center opacity-80">
        <Logo className="scale-90" />
      </div>
    </div>
  );
}
