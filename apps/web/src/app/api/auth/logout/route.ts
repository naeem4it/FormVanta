import { NextResponse } from "next/server";
import { destroySession } from "@/lib/session";
import { APP_URL } from "@/lib/utils";

export async function POST() {
  await destroySession();
  return NextResponse.redirect(`${APP_URL}/login`, { status: 303 });
}
