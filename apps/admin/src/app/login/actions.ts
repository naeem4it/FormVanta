"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@formvanta/db";
import { loginSchema } from "@formvanta/shared";
import { createAdminSession } from "@/lib/admin-session";

export type AdminLoginState = { error?: string } | undefined;

export async function adminLoginAction(_: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return { error: "Please enter a valid email and password." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const valid = user?.passwordHash ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid || user.deletedAt) return { error: "Invalid credentials." };
  if (user.isSuspended) return { error: "Account is suspended." };
  if (user.platformRole !== "SUPER_ADMIN") return { error: "Super Admin privileges are required to access this portal." };

  await createAdminSession(user.id);
  await prisma.auditLog.create({
    data: { actorId: user.id, action: "admin.login", entityType: "user", entityId: user.id },
  });
  redirect("/");
}
