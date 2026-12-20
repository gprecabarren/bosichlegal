import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ContactSettingsForm } from "../../../ContactSettingsForm";
import { getSiteContent } from "@/lib/content";
import { contactProtection } from "@/lib/contact-protection";
import { contactEmailSettings } from "@/lib/contact-email";

export const dynamic = "force-dynamic";

export default async function ContactSettingsPage() {
  const content = await getSiteContent();
  const email = contactEmailSettings(content);
  const protection = contactProtection(content.integrations);
  return (
    <>
      <div className="section-heading">
        <div>
          <Link className="back-link" href="/admin/solicitudes-contacto"><ArrowLeft size={16} /> Solicitudes de contacto</Link>
          <h2>Configuración del formulario</h2>
        </div>
      </div>
      <ContactSettingsForm settings={{
        to: email.to, from: email.from, emailEnabled: email.enabled, emailConfigured: email.configured,
        googleEnabled: protection.googleEnabled, googleReady: protection.googleReady,
        googleSecretPresent: protection.googleSecretPresent,
        recaptchaSiteKey: content.integrations?.recaptchaSiteKey || "",
      }} />
    </>
  );
}
