import { NextResponse, type NextRequest } from "next/server";
import * as oidc from "openid-client";
import { createSession } from "@/lib/auth";
import { permittedVercelEmails, vercelCallback, vercelCookieOptions, vercelFlowCookie, vercelOidc } from "@/lib/admin-vercel";

export async function GET(request: NextRequest) {
  let path = "/admin/login?error=vercel";
  try {
    if (request.nextUrl.origin + request.nextUrl.pathname !== vercelCallback) throw new Error();
    const value = request.cookies.get(vercelFlowCookie)?.value;
    if (!value) throw new Error();
    const { verifier, state, nonce } = JSON.parse(value);
    if (![verifier, state, nonce].every(entry => typeof entry === "string" && entry.length >= 32)) throw new Error();
    const config = await vercelOidc();
    const tokens = await oidc.authorizationCodeGrant(config, new URL(request.url), {
      pkceCodeVerifier: verifier, expectedState: state, expectedNonce: nonce, idTokenExpected: true,
    });
    const claims = tokens.claims();
    if (!claims?.sub) throw new Error();
    const identity = await oidc.fetchUserInfo(config, tokens.access_token, claims.sub);
    if (identity.email_verified !== true || !identity.email || !permittedVercelEmails().includes(identity.email.toLowerCase())) throw new Error();
    await createSession(process.env.ADMIN_USERNAME!);
    path = "/admin";
  } catch {
    // Do not disclose tokens or identity-provider errors in the response.
  }
  const response = NextResponse.redirect(new URL(path, vercelCallback));
  response.cookies.set(vercelFlowCookie, "", { ...vercelCookieOptions, maxAge: 0 });
  return response;
}
