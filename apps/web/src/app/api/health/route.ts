import { NextResponse } from "next/server";
import { prisma } from "@formvanta/db";

/** Liveness + DB readiness probe for load balancers. */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", app: "web", db: "up" });
  } catch {
    return NextResponse.json({ status: "degraded", app: "web", db: "down" }, { status: 503 });
  }
}
