import "server-only";

import type { SiteContent } from "@/types/site";
export function contactEmailSettings(content: SiteContent) {
  return {
    enabled: content.integrations?.contactNotificationsEnabled ?? true,
    configured: Boolean(process.env.RESEND_API_KEY?.trim()),
    to: content.integrations?.contactNotifyEmail?.trim() || process.env.CONTACT_NOTIFY_EMAIL?.trim() || content.contact.email,
    from: content.integrations?.contactFromEmail?.trim() || process.env.CONTACT_FROM_EMAIL?.trim() || "Bosich Legal <contacto@bosichlegal.cl>",
  };
}

export async function notifyContactSubmission(content: SiteContent, submissionId?: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const { enabled, to, from } = contactEmailSettings(content);
  if (!enabled) return { ok: false, error: null };
  if (!apiKey) return { ok: false, error: "Falta la clave de envío privada en Vercel." };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "bosichlegal.cl/1.0",
        ...(submissionId ? { "Idempotency-Key": `contact-notification/${submissionId}` } : {}),
      },
      body: JSON.stringify({
        from,
        to,
        subject: submissionId ? "Nueva solicitud de contacto | Bosich Legal" : "Prueba de avisos | Bosich Legal",
        text: submissionId
          ? "Recibiste una solicitud en el formulario de Bosich Legal. Revísala en el panel: https://www.bosichlegal.cl/admin/solicitudes-contacto"
          : "Este correo confirma que el panel puede enviar avisos de prueba de Bosich Legal. Las solicitudes se revisan en: https://www.bosichlegal.cl/admin/solicitudes-contacto",
      }),
      signal: AbortSignal.timeout(5500),
    });
    return response.ok
      ? { ok: true, error: null }
      : { ok: false, error: response.status === 429 ? "El proveedor alcanzó el límite de envíos." : "El proveedor rechazó el envío. Revisa la clave y el dominio del remitente." };
  } catch {
    return { ok: false, error: "No se pudo conectar con el proveedor de correo." };
  }
}
