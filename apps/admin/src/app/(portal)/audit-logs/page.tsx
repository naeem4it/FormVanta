import { prisma } from "@formvanta/db";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const logs = await prisma.auditLog.findMany({
    include: { actor: true, workspace: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Audit Logs</h1>
        <p className="text-sm text-muted">Immutable trail of authentication, form, and super-admin actions.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs font-bold uppercase tracking-wide text-muted">
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Workspace</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3 text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-surface/60">
                <td className="px-4 py-3 font-mono text-xs font-bold text-primary">{l.action}</td>
                <td className="px-4 py-3 text-xs text-ink">{l.actor?.email ?? "system"}</td>
                <td className="px-4 py-3 text-xs text-muted">{l.workspace?.name ?? "Platform"}</td>
                <td className="px-4 py-3 text-xs text-muted">
                  {l.entityType}
                  {l.entityId ? ` (${l.entityId.slice(0, 8)}…)` : ""}
                </td>
                <td className="px-4 py-3 text-right text-xs text-muted">{l.createdAt.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
