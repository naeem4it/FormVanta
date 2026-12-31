import type { NextConfig } from "next";

/**
 * FormVanta Admin Frontend — deployed as a separate Next.js application
 * mounted under `/admin` (e.g. https://formvanta.com/admin or http://localhost:3001/admin).
 */
const nextConfig: NextConfig = {
  basePath: "/admin",
  reactStrictMode: true,
  transpilePackages: ["@formvanta/shared", "@formvanta/db"],
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  poweredByHeader: false,
};

export default nextConfig;
