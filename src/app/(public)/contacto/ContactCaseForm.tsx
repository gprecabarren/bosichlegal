"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { submitContactCase } from "./actions";
import type { PageFieldValue } from "@/types/site";
import type { ContactCaptcha } from "@/lib/contact-captcha";
import { ContactCaptchaWidget } from "./ContactCaptchaWidget";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function ContactCaseForm({ captcha, unavailable, copy }: { captcha: ContactCaptcha | null; unavailable: boolean; copy: Record<string, PageFieldValue> }) {
  const text = (key: string) => typeof copy[key] === "string" ? copy[key] as string : "";
  const subjects = Array.isArray(copy.subjects) ? copy.subjects : [];
  const [token, setToken] = useState("");
  const widgetReset = useRef<(() => void) | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const startedAt = useRef<HTMLInputElement>(null);
  useEffect(() => { if (startedAt.current) startedAt.current.value = String(Date.now()); }, []);

  const [state, action, pending] = useActionState(async (previous: Parameters<typeof submitContactCase>[0], data: FormData) => {
    let result: Awaited<ReturnType<typeof submitContactCase>>;
    try {
      result = await submitContactCase(previous, data);
    } catch {
      result = { ok: false, message: "No se pudo enviar el formulario. Intenta nuevamente o escríbenos por WhatsApp." };
    }
    if (result.ok) {
      form.current?.reset();
      if (startedAt.current) startedAt.current.value = String(Date.now());
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "generate_lead", lead_type: "contact_form" });
    }
    setToken("");
    widgetReset.current?.();
    return result;
  }, null);

  return (
    <form ref={form} className="contact-form" method="post" aria-busy={pending} onSubmit={(event) => {
      event.preventDefault();
      if (pending || unavailable || (captcha && !token)) return;
      const data = new FormData(event.currentTarget);
      if (captcha) data.set(captcha.provider === "google" ? "g-recaptcha-response" : "cf-turnstile-response", token);
      startTransition(() => action(data));
    }}>
      <div className="section-heading compact">
        <div>
          <p className="eyebrow">{text("formEyebrow")}</p>
          <h2>{text("formTitle")}</h2>
        </div>
      </div>

      <input ref={startedAt} type="hidden" name="startedAt" />
      <label className="sr-only" aria-hidden="true">
        Empresa
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="form-grid">
        <label>
          {text("nameLabel")}
          <input name="name" autoComplete="name" required maxLength={90} />
        </label>
        <label>
          {text("emailLabel")}
          <input name="email" type="email" autoComplete="email" required maxLength={160} />
        </label>
        <label>
          {text("phoneLabel")}
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </label>
        <label>
          {text("subjectLabel")}
          <select name="subject" defaultValue="" required>
            <option value="" disabled>{text("subjectPlaceholder")}</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        {text("messageLabel")}
        <textarea
          name="message"
          rows={7}
          required
          minLength={20}
          maxLength={2800}
          placeholder={text("messagePlaceholder")}
        />
      </label>

      <label className="checkbox-label contact-consent">
        <input name="privacy" type="checkbox" required />
        {text("consentLabel")}
      </label>

      {captcha ? <ContactCaptchaWidget captcha={captcha} onToken={setToken} registerReset={(reset) => { widgetReset.current = reset; }} /> : null}
      {unavailable ? <p className="admin-error" role="alert">La verificación no está disponible. Contáctanos por WhatsApp.</p> : null}

      <button className="button" type="submit" disabled={pending || unavailable || Boolean(captcha && !token)}>
        <Send size={18} />
        {pending ? text("pendingButton") : text("submitButton")}
      </button>

      {state?.message ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "admin-success" : "admin-error"}>{state.message}</p>
      ) : null}
    </form>
  );
}
