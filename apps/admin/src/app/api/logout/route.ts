import { NextResponse } from "next/server";
import { destroyAdminSession } from "@/lib/admin-session";

export async function POST() {
  await destroyAdminSession();
  const base = process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3035/admin";
  return NextResponse.redirect(`${base.replace(/\/$/, "")}/login`, { status: 303 });
}
