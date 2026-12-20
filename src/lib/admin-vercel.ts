import "server-only";
import * as oidc from "openid-client";

export const vercelCallback = "https://www.bosichlegal.cl/admin/api/vercel/callback";
export const vercelFlowCookie = "bosich_vercel_login";
export const vercelCookieOptions = { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/admin/api/vercel", maxAge: 600 };

export function permittedVercelEmails() {
  return (process.env.VERCEL_ADMIN_EMAILS || "").split(",").map(email => email.trim().toLowerCase()).filter(Boolean);
}

export function vercelLoginEnabled() {
  return Boolean(process.env.VERCEL_APP_CLIENT_ID && process.env.VERCEL_APP_CLIENT_SECRET && process.env.ADMIN_USERNAME && process.env.ADMIN_SESSION_SECRET && permittedVercelEmails().length);
}

export async function vercelOidc() {
  if (!vercelLoginEnabled()) throw new Error("Vercel login is not configured");
  const secret = process.env.VERCEL_APP_CLIENT_SECRET!;
  const config = await oidc.discovery(new URL("https://vercel.com"), process.env.VERCEL_APP_CLIENT_ID!, secret, oidc.ClientSecretPost(secret), { timeout: 8 });
  oidc.enableNonRepudiationChecks(config);
  return config;
}
