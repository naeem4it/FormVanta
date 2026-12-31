import Link from "next/link";
import { prisma } from "@formvanta/db";
import { getFieldDefinition, type FormSnapshot } from "@formvanta/shared";
import { Badge } from "@/components/ui/Primitives";
import { buttonClass } from "@/components/ui/Button";

export const metadata = { title: "Form Templates" };
export const dynamic = "force-dynamic";

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  const all = await prisma.formTemplate.findMany({ where: { isPublished: true }, orderBy: [{ isFeatured: "desc" }, { usageCount: "desc" }] });
  const categories = [...new Set(all.map((t) => t.category))].sort();
  const templates = all.filter(
    (t) => (!category || t.category === category) && (!q || `${t.title} ${t.description} ${t.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <section className="mx-auto max-w-7xl px-5 py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-5xl font-extrabold">Form templates</h1>
        <p className="mt-3 text-lg text-ink-soft">Start with a proven template and make it yours in the builder.</p>
      </div>

      <form className="mt-8 flex flex-wrap items-center gap-2">
        <input name="q" defaultValue={q} placeholder="Search templates…" className="h-10 w-72 rounded-lg border border-line px-3 text-sm focus:border-primary focus:outline-none" />
        <Link href="/templates" className={buttonClass(!category ? "primary" : "outline", "sm")}>
          All
        </Link>
        {categories.map((c) => (
          <Link key={c} href={`/templates?category=${encodeURIComponent(c)}`} className={buttonClass(category === c ? "primary" : "outline", "sm")}>
            {c}
          </Link>
        ))}
      </form>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => {
          const snap = t.schemaSnapshot as unknown as FormSnapshot;
          const preview = snap.fields.filter((f) => getFieldDefinition(f.type)?.valueKind !== "none").slice(0, 3);
          return (
            <div key={t.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="space-y-2.5 bg-gradient-to-br from-primary-soft to-accent-soft/60 p-5">
                <div className="font-display text-base font-bold">{t.title}</div>
                {preview.map((f) => (
                  <div key={f.fieldKey}>
                    <div className="mb-1 text-[11px] font-semibold text-ink-soft">{f.label}</div>
                    <div className="h-7 rounded-md border border-line bg-white" />
                  </div>
                ))}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2">
                  <Badge tone="violet">{t.category}</Badge>
                  {t.isFeatured && <Badge tone="coral">Featured</Badge>}
                </div>
                <p className="mt-3 flex-1 text-sm text-ink-soft">{t.description}</p>
                <Link href={`/dashboard?template=${t.slug}`} className={buttonClass("primary", "md", "mt-5 w-full")}>
                  Use template
                </Link>
              </div>
            </div>
          );
        })}
        {templates.length === 0 && <p className="text-muted">No templates match your search.</p>}
      </div>
    </section>
  );
}
