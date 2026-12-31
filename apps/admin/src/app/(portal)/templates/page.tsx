import { prisma } from "@formvanta/db";
import { toggleTemplateFlagAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminTemplatesPage() {
  const templates = await prisma.formTemplate.findMany({ orderBy: [{ isFeatured: "desc" }, { usageCount: "desc" }] });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">System Templates</h1>
        <p className="text-sm text-muted">Control which form templates appear in the Client Template Gallery.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs font-bold uppercase tracking-wide text-muted">
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Clones</th>
              <th className="px-4 py-3 text-right">Visibility</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {templates.map((t) => (
              <tr key={t.id} className="hover:bg-surface/60">
                <td className="px-4 py-3">
                  <div className="font-bold text-ink">{t.title}</div>
                  <div className="text-xs text-muted">{t.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-muted">{t.category}</td>
                <td className="px-4 py-3 text-xs font-bold text-ink">{t.usageCount}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <form action={toggleTemplateFlagAction.bind(null, t.id, "isFeatured")}>
                      <button
                        type="submit"
                        className={`rounded-lg px-3 py-1 text-xs font-bold ${
                          t.isFeatured ? "bg-accent-soft text-accent-dark" : "bg-surface text-muted"
                        }`}
                      >
                        {t.isFeatured ? "Featured" : "Standard"}
                      </button>
                    </form>
                    <form action={toggleTemplateFlagAction.bind(null, t.id, "isPublished")}>
                      <button
                        type="submit"
                        className={`rounded-lg px-3 py-1 text-xs font-bold ${
                          t.isPublished ? "bg-mint-soft text-mint" : "bg-rose/10 text-rose"
                        }`}
                      >
                        {t.isPublished ? "Published" : "Hidden"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
