"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import type { ContactCaptcha } from "@/lib/contact-captcha";

type ProviderApi = {
  render: (element: HTMLElement, options: {
    sitekey: string;
    size: "compact";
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
  const [failed, setFailed] = useState(false);
  const google = captcha.provider === "google";

  function handleError() {
    onToken("");
    setFailed(true);
  }

  function renderWidget() {
    if (!host.current || host.current.childElementCount) return;
    const providers = window as Window & { grecaptcha?: ProviderApi; turnstile?: ProviderApi };
    const api = google ? providers.grecaptcha : providers.turnstile;
    if (!api) { handleError(); return; }
    try {
      const id = api.render(host.current, {
        sitekey: captcha.siteKey,
        size: "compact",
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
        onReady={renderWidget}
        onError={handleError}
      />
      <div ref={host} />
      {failed ? <p className="admin-error" role="alert">No cargó la verificación. Recarga la página o contáctanos por WhatsApp.</p> : null}
    </div>
  );
}
