import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { APP_URL } from "@/lib/utils";

/** Starts the Google OAuth 2.0 authorization-code flow. */
export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return NextResponse.redirect(`${APP_URL}/login`);

  const state = crypto.randomUUID();
  const jar = await cookies();
  jar.set("fv_oauth_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${APP_URL}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}
