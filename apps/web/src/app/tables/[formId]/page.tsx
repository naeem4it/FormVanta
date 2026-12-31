import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";
import { prisma } from "@formvanta/db";
import { isInputField } from "@formvanta/shared";
import { requireSession } from "@/lib/rbac";
import { Badge } from "@/components/ui/Primitives";
import { buttonClass } from "@/components/ui/Button";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

function formatAnswer(val: unknown): string {
  if (val === undefined || val === null) return "—";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") return String(val);
  if (Array.isArray(val)) return val.join(", ");
  if (typeof val === "object") return Object.values(val as Record<string, unknown>).filter(Boolean).join(" ");
  return "—";
}

export default async function TablesPage({ params }: { params: Promise<{ formId: string }> }) {
  const session = await requireSession("VIEWER");
  const { formId } = await params;

  const form = await prisma.form.findFirst({
    where: { id: formId, workspaceId: session.workspace.id, deletedAt: null },
    include: {
      fields: { orderBy: [{ pageIndex: "asc" }, { sortOrder: "asc" }] },
      submissions: { where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 200 },
    },
  });

  if (!form) notFound();
  const columns = form.fields.filter((f) => isInputField(f.type));

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="flex h-14 items-center justify-between border-b border-line bg-ink px-5 text-white">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="font-display text-sm font-bold">{form.title} — Tables</span>
          <Badge tone="violet">{form.submissions.length} rows</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/builder/${form.id}`} className={buttonClass("dark", "sm", "border border-white/15")}>
            <Pencil className="h-3.5 w-3.5" /> Builder
          </Link>
          {form.status === "PUBLISHED" && (
            <Link href={`/f/${form.slug}`} target="_blank" className={buttonClass("accent", "sm")}>
              <ExternalLink className="h-3.5 w-3.5" /> Open Form
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface text-xs font-bold uppercase tracking-wide text-muted">
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Status</th>
                  {columns.map((c) => (
                    <th key={c.fieldKey} className="px-4 py-3">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {form.submissions.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 2} className="px-6 py-16 text-center text-muted">
                      No submissions yet. Publish your form and share its link to start collecting responses.
                    </td>
                  </tr>
                ) : (
                  form.submissions.map((sub) => {
                    const ans = (sub.answers as Record<string, unknown>) ?? {};
                    return (
                      <tr key={sub.id} className="hover:bg-surface/60">
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-muted">{timeAgo(sub.submittedAt ?? sub.createdAt)}</td>
                        <td className="px-4 py-3">
                          <Badge tone="mint">{sub.status}</Badge>
                        </td>
                        {columns.map((c) => (
                          <td key={c.fieldKey} className="max-w-xs truncate px-4 py-3 text-ink">
                            {formatAnswer(ans[c.fieldKey])}
                          </td>
                        ))}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
