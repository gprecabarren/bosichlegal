"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { ContactCaptcha } from "@/lib/contact-captcha";

type ProviderApi = {
  render: (element: HTMLElement, options: {
    sitekey: string;
    size: "compact" | "normal";
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
  }) => number | string;
  reset: (widget: number | string) => void;
};

export function ContactCaptchaWidget({ captcha, onToken, registerReset }: {
  captcha: ContactCaptcha;
  onToken: (token: string) => void;
  registerReset: (reset: () => void) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [failed, setFailed] = useState(false);
  const google = captcha.provider === "google";

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  function handleError() {
    onToken("");
    setFailed(true);
  }

  function renderWidget(attempt = 0) {
    if (!host.current || host.current.childElementCount) return;
    const providers = window as Window & { grecaptcha?: ProviderApi; turnstile?: ProviderApi };
    const api = google ? providers.grecaptcha : providers.turnstile;
    // The loader's load event can fire before the provider's widget API is ready.
    if (typeof api?.render !== "function") {
      if (attempt < 50) timer.current = setTimeout(() => renderWidget(attempt + 1), 150);
      else handleError();
      return;
    }
    try {
      const id = api.render(host.current, {
        sitekey: captcha.siteKey,
        size: host.current.clientWidth >= 304 ? "normal" : "compact",
        callback: (token) => { setFailed(false); onToken(token); },
        "expired-callback": () => onToken(""),
        "error-callback": handleError,
      });
      registerReset(() => { if (host.current) api.reset(id); });
    } catch {
      handleError();
    }
  }

  return (
    <div className="contact-verification">
      <Script
        src={google ? "https://www.google.com/recaptcha/api.js?render=explicit&hl=es" : "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"}
        onReady={() => renderWidget()}
        onError={handleError}
      />
      <div ref={host} className="contact-verification-widget" />
      {failed ? <p className="admin-error" role="alert">No cargó la verificación. Recarga la página o contáctanos por WhatsApp.</p> : null}
    </div>
  );
}
