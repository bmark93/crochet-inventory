import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  isEmailAllowed,
  isGoogleOAuthConfigured,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const proto = req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host = req.headers.get("host") || url.host;
  const origin = `${proto}://${host}`;

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?error=not_configured", origin));
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("crochet_oauth_state")?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/login?error=invalid_state", origin));
  }

  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    `${origin}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=token_failed", origin));
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return NextResponse.redirect(new URL("/login?error=no_token", origin));
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userRes.ok) {
      return NextResponse.redirect(new URL("/login?error=userinfo_failed", origin));
    }

    const profile = (await userRes.json()) as {
      email?: string;
      name?: string;
    };

    if (!isEmailAllowed(profile.email)) {
      return NextResponse.redirect(new URL("/login?error=forbidden_email", origin));
    }

    const sessionToken = await signSessionToken(
      profile.email!.toLowerCase(),
      profile.name || profile.email!
    );

    const res = NextResponse.redirect(new URL("/", origin));
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: proto === "https",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    res.cookies.set("crochet_oauth_state", "", { path: "/", maxAge: 0 });
    return res;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(new URL("/login?error=callback_exception", origin));
  }
}
