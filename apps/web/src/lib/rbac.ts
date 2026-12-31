import { redirect } from "next/navigation";
import type { WorkspaceRole } from "@formvanta/db";
import { getCurrentSession, type CurrentSession } from "./session";

const ROLE_RANK: Record<WorkspaceRole, number> = { VIEWER: 0, EDITOR: 1, ADMIN: 2, OWNER: 3 };

export function hasRole(role: WorkspaceRole, required: WorkspaceRole) {
  return ROLE_RANK[role] >= ROLE_RANK[required];
}

/** Use in server components / actions that require a signed-in user. */
export async function requireSession(minRole: WorkspaceRole = "VIEWER"): Promise<CurrentSession> {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  if (!hasRole(session.membership.role, minRole)) {
    throw new Error("You do not have permission to perform this action.");
  }
  return session;
}
