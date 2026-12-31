import { prisma } from "@formvanta/db";
import { toggleUserSuspensionAction, updateUserRoleAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    include: { _count: { select: { memberships: true, formsCreated: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Users &amp; Roles</h1>
        <p className="text-sm text-muted">Manage platform accounts, super-admin access, and suspensions.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs font-bold uppercase tracking-wide text-muted">
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Forms</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-surface/60">
                <td className="px-4 py-3">
                  <div className="font-bold text-ink">{u.name}</div>
                  <div className="text-xs text-muted">{u.email}</div>
                </td>
                <td className="px-4 py-3">
                  <form action={updateUserRoleAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <select
                      name="role"
                      defaultValue={u.platformRole}
                      className="rounded-lg border border-line bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option value="USER">USER</option>
                      <option value="SUPPORT">SUPPORT</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                    <button type="submit" className="rounded-md bg-surface px-2.5 py-1 text-xs font-bold text-ink hover:bg-primary-soft hover:text-primary">
                      Save
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-muted">{u._count.formsCreated}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      u.isSuspended ? "bg-rose/10 text-rose" : "bg-mint-soft text-mint"
                    }`}
                  >
                    {u.isSuspended ? "Suspended" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <form action={toggleUserSuspensionAction.bind(null, u.id)}>
                    <button
                      type="submit"
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        u.isSuspended ? "bg-mint-soft text-mint hover:bg-mint/20" : "bg-rose/10 text-rose hover:bg-rose/20"
                      }`}
                    >
                      {u.isSuspended ? "Unsuspend" : "Suspend"}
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
