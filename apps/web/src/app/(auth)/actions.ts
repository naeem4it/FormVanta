"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@formvanta/db";
import { loginSchema, registerSchema } from "@formvanta/shared";
import { createSession, destroySession } from "@/lib/session";
import { createUserWithWorkspace } from "@/lib/accounts";

export type AuthState = { error?: string; fieldErrors?: Record<string, string[] | undefined>; values?: Record<string, string> } | undefined;

function safeNext(next: FormDataEntryValue | null): string {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
}

export async function registerAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? "") };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, values: { name: raw.name, email: raw.email } };

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return { fieldErrors: { email: ["An account with this email already exists."] }, values: { name: raw.name, email: raw.email } };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const { user, workspace } = await createUserWithWorkspace({ email: parsed.data.email, name: parsed.data.name, passwordHash });
  await createSession(user.id, workspace.id);
  redirect("/dashboard?welcome=1");
}

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = { email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? "") };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, values: { email: raw.email } };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const valid = user?.passwordHash ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid || user.deletedAt) return { error: "Invalid email or password.", values: { email: raw.email } };
  if (user.isSuspended) return { error: "This account has been suspended. Please contact support.", values: { email: raw.email } };

  const membership = await prisma.workspaceMember.findFirst({ where: { userId: user.id }, orderBy: { joinedAt: "asc" } });
  if (!membership) return { error: "No workspace found for this account." };

  await createSession(user.id, membership.workspaceId);
  redirect(safeNext(formData.get("next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
