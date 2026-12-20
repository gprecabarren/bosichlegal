import "server-only";

import { randomUUID } from "node:crypto";
import type { NewsPost, NewsStatus } from "@/types/news";
import { getSupabaseAdmin, newsImagesBucket, newsPostsTable } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";
import { sanitizeNewsHtml, sanitizeNewsImageUrl } from "@/lib/news-html";
export { sanitizeNewsHtml } from "@/lib/news-html";

export class NewsError extends Error {}

function validateNewsId(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new NewsError("La noticia no es válida. Actualiza la página e inténtalo nuevamente.");
  }
}

export function textFromHtml(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 88);
}

async function ensureUniqueSlug(baseSlug: string, currentId?: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  const cleanBase = baseSlug || `noticia-${Date.now()}`;
  let candidate = cleanBase;
  let suffix = 2;

  while (true) {
    let query = supabase.from(newsPostsTable).select("id").eq("slug", candidate).limit(1);
    if (currentId) query = query.neq("id", currentId);
    const { data, error } = await query;
    if (error) throw new NewsError("No se pudo comprobar el enlace de la noticia. Inténtalo nuevamente.");
    if (!data || data.length === 0) return candidate;
    candidate = `${cleanBase}-${suffix}`;
    suffix += 1;
  }
}

export async function listNewsPosts(options: { includeDrafts?: boolean; limit?: number } = {}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  let query = supabase
    .from(newsPostsTable)
    .select("*")
    .is("deleted_at", null)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (!options.includeDrafts) query = query.eq("status", "published");
  if (options.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) return [];
  return (data || []) as NewsPost[];
}

export async function listAdminNewsPosts() {
  await requireAdmin();
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  const posts: NewsPost[] = [];
  // Fetch every page so both counters remain accurate beyond the API row limit.
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(newsPostsTable).select("*")
      .order("created_at", { ascending: false }).order("id").range(from, from + 999);
    if (error) throw new NewsError("No se pudieron cargar las noticias. Revisa la conexión y la migración de noticias.");
    posts.push(...((data || []) as NewsPost[]));
    if (!data || data.length < 1000) return posts;
  }
}

export async function getAdminNewsPost(id: string): Promise<NewsPost | null> {
  await requireAdmin();
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const result = await getSupabaseAdmin()?.from(newsPostsTable).select("*").eq("id", id).is("deleted_at", null).maybeSingle();
  if (result?.error) throw new NewsError("No se pudo cargar la noticia.");
  return result?.data ?? null;
}

export async function getNewsPostBySlug(slug: string, includeDrafts = false) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  let query = supabase.from(newsPostsTable).select("*").eq("slug", slug).is("deleted_at", null).limit(1);
  if (!includeDrafts) query = query.eq("status", "published");

  const { data, error } = await query.single();
  if (error || !data) return null;
  return data as NewsPost;
}

export async function uploadNewsImage(file: File) {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");
  if (!file || file.size === 0) return null;
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  if (!extensions[file.type]) throw new NewsError("La imagen debe ser JPG, PNG o WebP.");
  if (file.size > 4 * 1024 * 1024) throw new NewsError("La imagen no puede superar 4 MB.");

  const extension = extensions[file.type];
  const path = `${randomUUID()}.${extension}`;
  const bytes = await file.arrayBuffer();
  const { error } = await supabase.storage.from(newsImagesBucket).upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new NewsError("No se pudo cargar la imagen. Selecciónala e inténtalo nuevamente.");

  const { data } = supabase.storage.from(newsImagesBucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function createNewsPost(input: {
  category_id?: string | null;
  title: string;
  slug?: string;
  excerpt?: string;
  content_html: string;
  cover_image_url?: string | null;
  status: NewsStatus;
  seo_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  noindex?: boolean;
}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  const title = input.title.trim();
  if (title.length < 4) throw new NewsError("El título debe tener al menos 4 caracteres.");

  const content_html = sanitizeNewsHtml(input.content_html);
  if (textFromHtml(content_html).length < 40) throw new NewsError("La noticia necesita un contenido más completo.");

  const slug = await ensureUniqueSlug(slugify(input.slug || title));
  const published_at = input.status === "published" ? new Date().toISOString() : null;
  const { error } = await supabase.from(newsPostsTable).insert({
    ...(input.category_id !== undefined ? { category_id: input.category_id } : {}),
    title,
    slug,
    excerpt: input.excerpt?.trim() || textFromHtml(content_html).slice(0, 180),
    content_html,
    cover_image_url: sanitizeNewsImageUrl(input.cover_image_url || "") || null,
    status: input.status,
    published_at,
    seo_title: input.seo_title?.trim() || null,
    meta_description: input.meta_description?.trim() || null,
    focus_keyword: input.focus_keyword?.trim() || null,
    canonical_url: sanitizeNewsImageUrl(input.canonical_url || "") || null,
    og_title: input.og_title?.trim() || null,
    og_description: input.og_description?.trim() || null,
    noindex: Boolean(input.noindex),
  });

  if (error) throw new NewsError("No se pudo guardar la noticia. Los datos del formulario se conservaron.");
}

export async function updateNewsPost(id: string, input: {
  category_id?: string | null;
  title: string;
  slug?: string;
  excerpt?: string;
  content_html: string;
  cover_image_url?: string | null;
  status: NewsStatus;
  seo_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  noindex?: boolean;
}) {
  validateNewsId(id);
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  const current = await supabase.from(newsPostsTable).select("published_at,slug,status").eq("id", id).is("deleted_at", null).single();
  if (current.error || !current.data) throw new NewsError("No se pudo editar la noticia. Puede estar en la papelera o ya no existir.");

  const title = input.title.trim();
  if (title.length < 4) throw new NewsError("El título debe tener al menos 4 caracteres.");

  const content_html = sanitizeNewsHtml(input.content_html);
  if (textFromHtml(content_html).length < 40) throw new NewsError("La noticia necesita un contenido más completo.");

  const slug = current.data.status === "published" ? current.data.slug : await ensureUniqueSlug(slugify(input.slug || title), id);
  const published_at =
    input.status === "published"
      ? current.data?.published_at || new Date().toISOString()
      : null;

  const { data, error } = await supabase
    .from(newsPostsTable)
    .update({
      ...(input.category_id !== undefined ? { category_id: input.category_id } : {}),
      title,
      slug,
      excerpt: input.excerpt?.trim() || textFromHtml(content_html).slice(0, 180),
      content_html,
      cover_image_url: sanitizeNewsImageUrl(input.cover_image_url || "") || null,
      status: input.status,
      published_at,
      seo_title: input.seo_title?.trim() || null,
      meta_description: input.meta_description?.trim() || null,
      focus_keyword: input.focus_keyword?.trim() || null,
      canonical_url: sanitizeNewsImageUrl(input.canonical_url || "") || null,
      og_title: input.og_title?.trim() || null,
      og_description: input.og_description?.trim() || null,
      noindex: Boolean(input.noindex),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id).is("deleted_at", null).select("id").single();

  if (error || !data) throw new NewsError("No se pudo actualizar la noticia. Conservamos tus datos; comprueba que no esté en la papelera.");
}

export async function deleteNewsPost(id: string) {
  validateNewsId(id);
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  const now = new Date().toISOString();
  const { data, error } = await supabase.from(newsPostsTable).update({
    deleted_at: now, status: "draft", published_at: null, updated_at: now,
  }).eq("id", id).is("deleted_at", null).select("id").single();
  if (error || !data) throw new NewsError("No se pudo enviar la noticia a la papelera. Actualiza la página e inténtalo nuevamente.");
}

export async function restoreNewsPost(id: string) {
  validateNewsId(id);
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  const { data, error } = await supabase.from(newsPostsTable).update({
    deleted_at: null, status: "draft", published_at: null, updated_at: new Date().toISOString(),
  }).eq("id", id).not("deleted_at", "is", null).select("id").single();
  if (error || !data) throw new NewsError("No se pudo restaurar la noticia. Comprueba que siga en la papelera.");
}

export async function permanentlyDeleteNewsPost(id: string) {
  validateNewsId(id);
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new NewsError("Supabase no está configurado.");

  // Images may also be used by other posts; remove only the trashed database row.
  const { data, error } = await supabase.from(newsPostsTable).delete()
    .eq("id", id).not("deleted_at", "is", null).select("id").single();
  if (error || !data) throw new NewsError("No se pudo eliminar la noticia definitivamente. Solo puedes eliminar noticias que estén en la papelera.");
}
