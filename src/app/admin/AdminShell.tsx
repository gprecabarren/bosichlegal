"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Building2, ExternalLink, FilePenLine, Files, FolderCog, Inbox, LayoutDashboard, LogOut, Menu, Palette, Scale, UsersRound, X } from "lucide-react";
import { logoutAction } from "./actions";
import { AdminSearch } from "./AdminSearch";

const sections = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/crear-blog", label: "Noticias", icon: FilePenLine },
  { href: "/admin/paginas", label: "Páginas y SEO", icon: Files },
  { href: "/admin/servicios", label: "Servicios", icon: Scale },
  { href: "/admin/propiedades", label: "Propiedades", icon: Building2 },
  { href: "/admin/miembros", label: "Miembros", icon: UsersRound },
  { href: "/admin/solicitudes-contacto", label: "Solicitudes", icon: Inbox },
  { href: "/admin/apariencia", label: "Apariencia", icon: Palette },
  { href: "/admin/contenido", label: "Ajustes", icon: FolderCog },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const checkRestoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", checkRestoredPage);
    return () => window.removeEventListener("pageshow", checkRestoredPage);
  }, []);
  const current = sections.find(({href}) => pathname === href || (href !== "/admin" && pathname.startsWith(href + "/")));
  const links = () => sections.map(({ href, label, icon: Icon }) => (
    <Link key={href} href={href} className="workspace-link" aria-current={current?.href === href ? "page" : undefined} onClick={() => drawer.current?.close()}>
      <Icon size={17} aria-hidden="true" />{label}
    </Link>
  ));
  const accountActions = () => (
    <div className="workspace-account">
      <Link className="workspace-link" href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={17} />Ver sitio</Link>
      <form action={logoutAction}><button className="workspace-link" type="submit"><LogOut size={17} />Cerrar sesión</button></form>
    </div>
  );

  return (
    <div className="admin-workspace">
      <a className="workspace-skip" href="#admin-main">Ir al contenido</a>
      <aside className="workspace-sidebar">
        <Link href="/admin" className="workspace-brand"><img src="/assets/brand/logo-web.svg" alt="Bosich Legal" /></Link>
        <nav aria-label="Administración">{links()}</nav>
        {accountActions()}
      </aside>
      <dialog ref={drawer} className="workspace-drawer" aria-label="Menú de administración" onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
        <div className="workspace-drawer-inner">
          <div className="workspace-drawer-heading"><strong>Bosich Legal</strong><button type="button" className="workspace-icon" aria-label="Cerrar menú" onClick={() => drawer.current?.close()}><X size={20} /></button></div>
          <nav aria-label="Administración móvil">{links()}</nav>
          {accountActions()}
        </div>
      </dialog>
      <div className="workspace-body">
        <header className="workspace-top">
          <button type="button" className="workspace-icon workspace-toggle" aria-label="Abrir menú" onClick={() => drawer.current?.showModal()}><Menu size={22} /></button>
          <h1>{current?.label ?? "Administración"}</h1>
          <AdminSearch key={pathname} />
        </header>
        <main className="admin-page workspace-main" id="admin-main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
