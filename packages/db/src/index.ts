import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { __formvantaPrisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.__formvantaPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__formvantaPrisma = prisma;
}

export * from "@prisma/client";
