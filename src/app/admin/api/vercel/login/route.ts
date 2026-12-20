import { NextResponse } from "next/server";
import * as oidc from "openid-client";
import { vercelCallback, vercelCookieOptions, vercelFlowCookie, vercelOidc } from "@/lib/admin-vercel";

export async function GET(request: Request) {
  try {
    if (new URL(request.url).origin !== new URL(vercelCallback).origin) throw new Error();
    const config = await vercelOidc();
    const verifier = oidc.randomPKCECodeVerifier();
    const state = oidc.randomState();
    const nonce = oidc.randomNonce();
    const url = oidc.buildAuthorizationUrl(config, {
      redirect_uri: vercelCallback, scope: "openid email", state, nonce,
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      code_challenge_method: "S256",
    });
    const response = NextResponse.redirect(url);
    response.cookies.set(vercelFlowCookie, JSON.stringify({ verifier, state, nonce }), vercelCookieOptions);
    return response;
  } catch {
    return NextResponse.redirect(new URL("/admin/login?error=vercel", request.url));
  }
}
