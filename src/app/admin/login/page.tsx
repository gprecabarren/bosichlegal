import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { getSiteContent } from "@/lib/content";
import { vercelCallback, vercelLoginEnabled } from "@/lib/admin-vercel";
import "./login.css";

export const metadata: Metadata = {
  title: "Login admin",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }
  const [content, { error }] = await Promise.all([getSiteContent(), searchParams]);
  const enabled = vercelLoginEnabled();

  return (
    <main className="bosich-access">
      <section className="access-form-panel" aria-labelledby="access-title">
        <h1 id="access-title" className="sr-only">Acceso al panel de Bosich Legal</h1>
        <Link href="/" className="access-logo" aria-label="Bosich Legal, volver al sitio">
          <img src={content.appearance?.headerLogo || "/assets/brand/logo-web.svg"} alt="" />
        </Link>
        {error === "vercel" ? <p className="admin-error" role="alert">No se pudo verificar una cuenta autorizada de Vercel. Intenta nuevamente o usa tu acceso habitual.</p> : null}
        {enabled ? <a className="access-vercel" href={new URL("/admin/api/vercel/login", vercelCallback).href}><span className="access-vercel-mark" aria-hidden="true" />Continuar con Vercel</a> : null}
        {!enabled || error === "vercel" ? <LoginForm /> : null}
        <Link href="/" className="access-return">
          <ArrowLeft size={16} aria-hidden="true" /> Volver al sitio
        </Link>
      </section>
    </main>
  );
}
