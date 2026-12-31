import { Building2, FileText, Inbox, Users } from "lucide-react";
import { prisma } from "@formvanta/db";
import { formatNumber } from "@formvanta/shared";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [userCount, workspaceCount, formCount, submissionCount, recentUsers, recentLogs] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.workspace.count({ where: { deletedAt: null } }),
    prisma.form.count({ where: { deletedAt: null } }),
    prisma.submission.count({ where: { deletedAt: null } }),
    prisma.user.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const stats = [
    { label: "Total Users", value: formatNumber(userCount), icon: Users, tone: "bg-primary-soft text-primary" },
    { label: "Workspaces", value: formatNumber(workspaceCount), icon: Building2, tone: "bg-accent-soft text-accent-dark" },
    { label: "Active Forms", value: formatNumber(formCount), icon: FileText, tone: "bg-mint-soft text-mint" },
    { label: "Total Submissions", value: formatNumber(submissionCount), icon: Inbox, tone: "bg-amber/10 text-amber" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink">Platform Overview</h1>
        <p className="mt-1 text-sm text-muted">Real-time snapshot of FormVanta accounts, forms, and platform activity.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-6 shadow-xs">
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${s.tone}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-display text-3xl font-extrabold text-ink">{s.value}</div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-xs">
          <h2 className="font-display text-lg font-bold">Recent Signups</h2>
          <div className="mt-4 divide-y divide-line">
            {recentUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-bold text-ink">{u.name}</div>
                  <div className="text-xs text-muted">{u.email}</div>
                </div>
                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">{u.platformRole}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-xs">
          <h2 className="font-display text-lg font-bold">Recent Audit Activity</h2>
          <div className="mt-4 divide-y divide-line">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <span className="font-bold text-ink">{log.action}</span>
                  <span className="ml-2 text-muted">by {log.actor?.email ?? "system"}</span>
                </div>
                <span className="text-muted">{log.createdAt.toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
