"use server";

import { requireAdmin } from "@/lib/auth";
import { getSiteContent } from "@/lib/content";
import { staticPages } from "@/lib/page-content";
import { listAdminServicePages } from "@/lib/service-pages";
import { listAdminProperties } from "@/lib/properties";
import { listMembers } from "@/lib/members";
import { listNewsCategories } from "@/lib/news-categories";
import { getSupabaseAdmin, newsPostsTable } from "@/lib/supabase";
import type { SearchEntry } from "@/lib/admin-search";

const targets = [
  ["Noticias", "/crear-blog", "blog publicaciones borradores"],
  ["Páginas y SEO", "/paginas", "textos imágenes indexación"],
  ["Tarjetas de servicios", "/servicios", "logos títulos orden áreas"],
  ["Páginas de servicios", "/servicios/paginas", "especialidades seo editor"],
  ["Propiedades", "/propiedades", "catálogo ventas casas"],
  ["Apariencia", "/apariencia", "colores tipografía logo marca diseño"],
  ["Miembros", "/miembros", "equipo abogados fotografía"],
  ["Solicitudes de contacto", "/solicitudes-contacto", "consultas formularios"],
  ["Categorías de noticias", "/crear-blog/categorias", "editar temas añadir clasificación"],
  ["Nueva noticia", "/crear-blog/nueva", "crear artículo"],
  ["Papelera de noticias", "/crear-blog?vista=papelera", "restaurar eliminar"],
  ["Contacto y redes sociales", "/contenido#ajustes-contacto", "correo teléfono email whatsapp instagram linkedin nexoabogados horarios"],
  ["Menú y pie de página", "/contenido#ajustes-menu", "navegación footer encabezado"],
  ["Configuración técnica", "/contenido#ajustes-integraciones", "Search Console DNS"],
  ["Configuración del formulario", "/solicitudes-contacto/configuracion", "Google reCAPTCHA notificaciones correo avisos antispam"],
];

export async function loadAdminSearch(): Promise<SearchEntry[]> {
  await requireAdmin();
  const content = await getSiteContent();
  const settled = await Promise.allSettled([
    loadNewsSummaries(),
    listAdminServicePages(),
    listAdminProperties(),
    listMembers(content, true),
    listNewsCategories(),
  ] as const);
  const value = <T,>(result: PromiseSettledResult<T>) => result.status === "fulfilled" ? result.value : undefined;
  const [news, services, properties, members, categories] = [value(settled[0]), value(settled[1]), value(settled[2]), value(settled[3]), value(settled[4])];
  return [
    ...targets.map(([title, href, keywords]): SearchEntry => ({ title, href: "/admin" + href, keywords, trail: "Administración", kind: "section" })),
    ...staticPages.flatMap(page => {
      const href = `/admin/paginas/${page.id}`;
      return [
        { title: page.label, href, trail: "Páginas y SEO", kind: "item" as const },
        { title: `SEO de ${page.label}`, href: href + "?vista=seo", trail: "Páginas y SEO", kind: "field" as const },
        ...page.fields.map(field => ({ title: field.label, href: href + `#campo-${field.key}`, trail: `${page.label} · ${field.group}`, kind: "field" as const })),
      ];
    }),
    ...content.services.items.map((item): SearchEntry => ({ title: item.title, trail: "Tarjetas de servicios", href: "/admin/servicios", kind: "item" })),
    ...(news?.data ?? []).map((item): SearchEntry => ({ title: item.title, trail: item.status === "draft" ? "Noticias · Borrador" : "Noticias · Publicada", keywords: item.excerpt || "", href: `/admin/crear-blog/${item.id}`, kind: "item" })),
    ...(services ?? []).map((item): SearchEntry => ({ title: item.title, trail: "Páginas de servicios", keywords: item.slug, href: `/admin/servicios/paginas/${item.id}`, kind: "item" })),
    ...(properties ?? []).filter(item => !item.deleted_at).map((item): SearchEntry => ({ title: item.title, trail: "Propiedades", keywords: `${item.city} ${item.region}`, href: `/admin/propiedades/${item.id}`, kind: "item" })),
    ...(members ?? []).map((item): SearchEntry => ({ title: item.name, trail: "Miembros", keywords: item.role, href: `/admin/miembros#miembro-${item.id}`, kind: "item" })),
    ...(categories ?? []).map((item): SearchEntry => ({ title: item.title, trail: "Categorías de noticias", href: `/admin/crear-blog/categorias#categoria-${item.id}`, kind: "item" })),
  ];
}

async function loadNewsSummaries() {
  return await getSupabaseAdmin()?.from(newsPostsTable).select("id,title,excerpt,slug,status").is("deleted_at", null).order("created_at", { ascending: false }).limit(1000);
}
