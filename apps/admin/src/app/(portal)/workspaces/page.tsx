import { prisma } from "@formvanta/db";
import { updateWorkspacePlanAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminWorkspacesPage() {
  const [workspaces, plans] = await Promise.all([
    prisma.workspace.findMany({
      where: { deletedAt: null },
      include: {
        subscription: { include: { plan: true } },
        _count: { select: { members: true, forms: true, submissions: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.plan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Workspaces &amp; Subscriptions</h1>
        <p className="text-sm text-muted">Inspect tenant workspaces and override subscription plans.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs font-bold uppercase tracking-wide text-muted">
              <th className="px-4 py-3">Workspace</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Members / Forms / Subs</th>
              <th className="px-4 py-3">Plan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {workspaces.map((ws) => (
              <tr key={ws.id} className="hover:bg-surface/60">
                <td className="px-4 py-3">
                  <div className="font-bold text-ink">{ws.name}</div>
                  <div className="text-xs text-muted">{ws.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-muted">{ws.type}</td>
                <td className="px-4 py-3 text-xs font-semibold text-ink-soft">
                  {ws._count.members} / {ws._count.forms} / {ws._count.submissions}
                </td>
                <td className="px-4 py-3">
                  <form action={updateWorkspacePlanAction} className="flex items-center gap-2">
                    <input type="hidden" name="workspaceId" value={ws.id} />
                    <select
                      name="planCode"
                      defaultValue={ws.subscription?.plan.code ?? "STARTER"}
                      className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.code}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-white hover:bg-primary-dark">
                      Apply
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
