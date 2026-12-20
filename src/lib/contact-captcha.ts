export type ContactCaptcha = {
  provider: "google" | "turnstile";
  siteKey: string;
};

export function validContactCaptchaResult(result: unknown, allowedHosts: readonly string[]) {
  if (!result || typeof result !== "object") return false;
  const { success, hostname, "error-codes": errors } = result as Record<string, unknown>;
  return success === true && typeof hostname === "string"
    && allowedHosts.includes(hostname.toLowerCase())
    && (errors === undefined || (Array.isArray(errors) && errors.length === 0));
}

export async function verifyContactCaptcha(
  provider: ContactCaptcha["provider"],
  secret: string,
  token: string,
  allowedHosts: readonly string[],
) {
  if (!secret || !token) return false;
  try {
    const response = await fetch(provider === "google"
      ? "https://www.google.com/recaptcha/api/siteverify"
      : "https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5500),
    });
    return response.ok && validContactCaptchaResult(await response.json(), allowedHosts);
  } catch {
    return false;
  }
}
