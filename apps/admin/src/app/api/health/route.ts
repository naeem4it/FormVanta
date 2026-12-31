import { NextResponse } from "next/server";
import { prisma } from "@formvanta/db";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", app: "admin", db: "up" });
  } catch {
    return NextResponse.json({ status: "degraded", app: "admin", db: "down" }, { status: 503 });
  }
}
