"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getSiteContent, saveSiteContent } from "@/lib/content";
import { contactProtection } from "@/lib/contact-protection";
import { contactEmailSettings, notifyContactSubmission } from "@/lib/contact-email";

const mailbox = /^[^\s@<>,\r\n]+@[^\s@<>,\r\n]+\.[^\s@<>,\r\n]+$/;

export async function saveContactSettings(_: unknown, form: FormData) {
  try {
    await requireAdmin();
    const content = await getSiteContent();
    const to = String(form.get("recipient") || "").trim();
    const from = String(form.get("sender") || "").trim();
    const recaptchaSiteKey = String(form.get("recaptchaSiteKey") || "").trim();
    const recaptchaEnabled = form.get("recaptchaEnabled") === "on";
    const contactNotificationsEnabled = form.get("notify") === "on";
    if (!mailbox.test(to) || to.length > 180) return { ok: false, message: "Ingresa un correo de destino válido." };
    const senderAddress = from.match(/^[^<>\r\n]+ <([^<>]+)>$/)?.[1] || from;
    if (!mailbox.test(senderAddress) || from.length > 220) return { ok: false, message: "Ingresa un remitente válido del dominio verificado." };
    if (recaptchaSiteKey && !/^6[A-Za-z0-9_-]{39}$/.test(recaptchaSiteKey)) return { ok: false, message: "Ingresa una clave pública de Google válida." };
    const integrations = {
      ...content.integrations, contactNotifyEmail: to, contactFromEmail: from,
      contactNotificationsEnabled, recaptchaSiteKey, recaptchaEnabled,
    };
    if (recaptchaEnabled && !contactProtection(integrations).googleReady) {
      return { ok: false, message: "Configura las dos claves antes de activar Google reCAPTCHA." };
    }
    await saveSiteContent({ ...content, integrations });
    revalidatePath("/contacto");
    revalidatePath("/admin/solicitudes-contacto/configuracion");
    return { ok: true, message: "Configuración guardada." };
  } catch {
    return { ok: false, message: "No se pudo guardar la configuración. Revisa tu sesión e intenta de nuevo." };
  }
}

export async function sendContactTestEmail(_: unknown) {
  try {
    await requireAdmin();
    const content = await getSiteContent();
    const settings = contactEmailSettings(content);
    if (!settings.enabled) return { ok: false, message: "Activa y guarda los avisos antes de enviar una prueba." };
    const result = await notifyContactSubmission(content);
    return result.ok
      ? { ok: true, message: `El proveedor aceptó el aviso de prueba para ${settings.to}. Revisa la bandeja de entrada.` }
      : { ok: false, message: result.error || "No se pudo enviar el aviso de prueba." };
  } catch {
    return { ok: false, message: "No se pudo enviar el aviso de prueba. Revisa tu sesión." };
  }
}
