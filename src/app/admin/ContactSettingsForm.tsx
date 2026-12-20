"use client";

import { startTransition, useActionState } from "react";
import { Save, Send } from "lucide-react";
import { saveContactSettings, sendContactTestEmail } from "./contact-settings-actions";

export function ContactSettingsForm({ settings }: {
  settings: {
    to: string; from: string; emailEnabled: boolean; emailConfigured: boolean;
    googleEnabled: boolean; googleReady: boolean; googleSecretPresent: boolean;
    recaptchaSiteKey: string;
  };
}) {
  const [saved, save, saving] = useActionState(saveContactSettings, null);
  const [tested, test, testing] = useActionState(sendContactTestEmail, null);
  return (
    <div className="admin-contact-settings">
      <form className="admin-form" onSubmit={event => {
        event.preventDefault();
        if (saving) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => save(data));
      }}>
        <section>
          <h3>Google reCAPTCHA</h3>
          <p className="admin-help">{settings.googleReady ? settings.googleEnabled ? "Activo en /contacto" : "Configurado, pero desactivado" : "Configuración incompleta"}</p>
          <label className="checkbox-label"><input name="recaptchaEnabled" type="checkbox" defaultChecked={settings.googleEnabled} /> Activar la casilla de Google</label>
          <label>Clave pública opcional<input name="recaptchaSiteKey" maxLength={40} defaultValue={settings.recaptchaSiteKey} placeholder="Usar la clave configurada en Vercel" /></label>
          <p className="admin-help">Clave privada: {settings.googleSecretPresent ? "guardada en Vercel" : "pendiente en Vercel"}. La clave privada nunca se muestra en este panel.</p>
        </section>
        <section>
          <h3>Avisos por correo</h3>
          <p className="admin-help">{settings.emailConfigured ? (settings.emailEnabled ? "Envío habilitado" : "Envío desactivado") : "Pendiente de conectar Resend en Vercel"}</p>
          <label className="checkbox-label"><input name="notify" type="checkbox" defaultChecked={settings.emailEnabled} /> Avisar al recibir una solicitud</label>
          <div className="form-grid">
            <label>Correo que recibe los avisos<input name="recipient" type="email" required maxLength={180} defaultValue={settings.to} /></label>
            <label>Remitente verificado en Resend<input name="sender" required maxLength={220} defaultValue={settings.from} /></label>
          </div>
          <p className="admin-help">Los avisos no incluyen los datos del caso. Cada solicitud se conserva en el panel aunque el aviso falle.</p>
        </section>
        <div className="admin-actions">
          <button className="button" type="submit" disabled={saving || testing}><Save size={18} />{saving ? "Guardando..." : "Guardar configuración"}</button>
          {saved ? <p role={saved.ok ? "status" : "alert"} className={saved.ok ? "admin-success" : "admin-error"}>{saved.message}</p> : null}
        </div>
      </form>
      <form className="admin-actions" action={test}>
        <button className="button button-secondary" type="submit" disabled={testing || saving || !settings.emailConfigured || !settings.emailEnabled}><Send size={18} />{testing ? "Enviando..." : "Enviar prueba con los ajustes guardados"}</button>
        {tested ? <p role={tested.ok ? "status" : "alert"} className={tested.ok ? "admin-success" : "admin-error"}>{tested.message}</p> : null}
      </form>
    </div>
  );
}
