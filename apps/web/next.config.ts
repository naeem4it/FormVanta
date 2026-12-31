import type { NextConfig } from "next";

/**
 * Client app (main domain). In production the Admin app is served under
 * `/admin` on the same domain via Next.js Multi-Zones: set ADMIN_ORIGIN to the
 * admin deployment origin (e.g. https://formvanta-admin.vercel.app) and all
 * `/admin/*` traffic is transparently proxied there.
 */
const adminOrigin = process.env.ADMIN_ORIGIN?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@formvanta/shared", "@formvanta/db"],
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  poweredByHeader: false,
  async rewrites() {
    if (!adminOrigin) return [];
    return [
      { source: "/admin", destination: `${adminOrigin}/admin` },
      { source: "/admin/:path*", destination: `${adminOrigin}/admin/:path*` },
    ];
  },
};

export default nextConfig;
