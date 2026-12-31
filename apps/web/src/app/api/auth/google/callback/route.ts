import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@formvanta/db";
import { createSession } from "@/lib/session";
import { createUserWithWorkspace } from "@/lib/accounts";
import { APP_URL } from "@/lib/utils";

interface GoogleProfile {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  picture?: string;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("fv_oauth_state")?.value;
  jar.delete("fv_oauth_state");

  if (!code || !state || state !== expected) return NextResponse.redirect(`${APP_URL}/login?error=oauth_state`);

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${APP_URL}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) throw new Error("token exchange failed");
    const tokens = (await tokenRes.json()) as { access_token: string; refresh_token?: string };

    const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!profileRes.ok) throw new Error("userinfo failed");
    const profile = (await profileRes.json()) as GoogleProfile;
    if (!profile.email || !profile.email_verified) throw new Error("unverified email");

    const account = await prisma.account.findUnique({
      where: { provider_providerAccountId: { provider: "google", providerAccountId: profile.sub } },
      include: { user: true },
    });

    let userId: string;
    if (account) {
      userId = account.userId;
      if (account.user.isSuspended) return NextResponse.redirect(`${APP_URL}/login?error=suspended`);
    } else {
      const existing = await prisma.user.findUnique({ where: { email: profile.email.toLowerCase() } });
      if (existing) {
        if (existing.isSuspended) return NextResponse.redirect(`${APP_URL}/login?error=suspended`);
        await prisma.account.create({ data: { userId: existing.id, provider: "google", providerAccountId: profile.sub, accessToken: tokens.access_token, refreshToken: tokens.refresh_token } });
        userId = existing.id;
      } else {
        const { user } = await createUserWithWorkspace({
          email: profile.email.toLowerCase(),
          name: profile.name ?? profile.email.split("@")[0]!,
          avatarUrl: profile.picture,
          emailVerified: true,
          oauth: { provider: "google", providerAccountId: profile.sub, accessToken: tokens.access_token, refreshToken: tokens.refresh_token },
        });
        userId = user.id;
      }
    }

    const membership = await prisma.workspaceMember.findFirstOrThrow({ where: { userId }, orderBy: { joinedAt: "asc" } });
    await createSession(userId, membership.workspaceId);
    return NextResponse.redirect(`${APP_URL}/dashboard`);
  } catch {
    return NextResponse.redirect(`${APP_URL}/login?error=oauth_failed`);
  }
}
