import "server-only";

import type { SiteContent } from "@/types/site";
import { verifyContactCaptcha, type ContactCaptcha } from "./contact-captcha";

export function contactProtection(integrations: SiteContent["integrations"]) {
  const googleKey = integrations?.recaptchaSiteKey?.trim() || process.env.RECAPTCHA_SITE_KEY?.trim();
  const googleSecret = process.env.RECAPTCHA_SECRET_KEY?.trim();
  const turnstileKey = integrations?.turnstileSiteKey?.trim() || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const googleEnabled = integrations?.recaptchaEnabled ?? Boolean(googleKey || googleSecret);
  let captcha: ContactCaptcha | null = null;
  let secret: string | undefined;
  if (googleEnabled) {
    if (googleKey && googleSecret) {
      captcha = { provider: "google", siteKey: googleKey };
      secret = googleSecret;
    }
  } else if (turnstileKey && turnstileSecret) {
    captcha = { provider: "turnstile", siteKey: turnstileKey };
    secret = turnstileSecret;
  }
  const unavailable = !captcha && (googleEnabled || Boolean(turnstileKey || turnstileSecret));
  return {
    captcha,
    unavailable,
    googleEnabled,
    googleReady: Boolean(googleKey && googleSecret),
    googleSecretPresent: Boolean(googleSecret),
    async verify(data: FormData) {
      if (!captcha) return !unavailable;
      const field = captcha.provider === "google" ? "g-recaptcha-response" : "cf-turnstile-response";
      const token = data.get(field);
      if (typeof token !== "string" || token.length > 4096) return false;
      const hosts = ["bosichlegal.cl", "www.bosichlegal.cl"];
      if (process.env.NODE_ENV === "development") hosts.push("localhost", "127.0.0.1");
      return verifyContactCaptcha(captcha.provider, secret || "", token, hosts);
    },
  };
}
