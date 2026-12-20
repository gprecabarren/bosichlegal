"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, FileText, Pencil, Plus, Search, Tags, Trash2 } from "lucide-react";
import { normalizeSearch } from "@/lib/admin-search";
import type { NewsCategory, NewsPost } from "@/types/news";
import { NewsTrashButton } from "./NewsTrashButton";

export function NewsList({ posts, categories, trash, loadError }: { posts: Omit<NewsPost, "content_html">[]; categories: NewsCategory[]; trash: boolean; loadError: boolean }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState("");
  const active = posts.filter(post => !post.deleted_at);
  const deleted = posts.filter(post => post.deleted_at);
  const byCategory = new Map(categories.map(item => [item.id, item.title]));
  const filtered = (trash ? deleted : active).filter(post =>
    (!status || trash || post.status === status) &&
    (!category || (category === "none" ? !post.category_id : post.category_id === category)) &&
    normalizeSearch(query).split(" ").every(word => normalizeSearch(`${post.title} ${post.excerpt || ""}`).includes(word))
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const currentPage = Math.min(page, pages);

  return <section className="news-workspace">
    <div className="editor-section-heading">
      <div><h2>Blog jurídico</h2></div>
      <div className="news-list-actions"><Link href="/admin/crear-blog/categorias" className="button button-secondary"><Tags size={16} />Categorías</Link><Link href="/admin/crear-blog/nueva" className="button"><Plus size={18} />Nueva noticia</Link></div>
    </div>
    <nav className="admin-view-tabs" aria-label="Vistas de noticias">
      <Link href="/admin/crear-blog" aria-current={!trash ? "page" : undefined}><FileText size={16} />Activas ({active.length})</Link>
      <Link href="/admin/crear-blog?vista=papelera" aria-current={trash ? "page" : undefined}><Trash2 size={16} />Papelera ({deleted.length})</Link>
    </nav>
    {loadError ? <p className="admin-warning" role="alert">No se pudieron cargar todas las noticias o categorías. Revisa la conexión con Supabase.</p> : null}
    {feedback ? <p className="admin-success" role="status">{feedback}</p> : null}
    <div className="news-list-filter">
      <label className="news-list-search"><Search size={18} /><input type="search" aria-label="Buscar noticias" placeholder="Buscar por título o resumen" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></label>
      {!trash ? <select aria-label="Filtrar por estado" value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option value="">Todos los estados</option><option value="published">Publicadas</option><option value="draft">Borradores</option></select> : null}
      <select aria-label="Filtrar por categoría" value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}><option value="">Todas las categorías</option><option value="none">Sin categoría</option>{categories.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select>
    </div>
    {!filtered.length && !loadError ? <p className="news-list-empty">{query || status || category ? "No hay coincidencias." : trash ? "La papelera está vacía." : "No hay noticias activas."}</p> : null}
    {filtered.length ? <div className="news-table" role="list" aria-label="Noticias">
      <div className="news-table-labels" aria-hidden="true"><span>Publicación</span><span>Estado</span><span>Acciones</span></div>
      {filtered.slice((currentPage - 1) * 12, currentPage * 12).map(post => <article className="news-table-row" role="listitem" key={post.id}>
        <div className="news-row-article">
          {post.cover_image_url ? <img alt="" src={post.cover_image_url} loading="lazy" /> : <span><FileText size={20} /></span>}
          <div>{trash ? <h3>{post.title}</h3> : <h3><Link href={`/admin/crear-blog/${post.id}`}>{post.title}</Link></h3>}
            <small>{(post.category_id && byCategory.get(post.category_id)) || "Sin categoría"}</small>
          </div>
        </div>
        <div className="news-row-state"><span className={`status-pill ${post.status === "published" ? "status-contacted" : ""}`}>{trash ? "Eliminada" : post.status === "published" ? "Publicada" : "Borrador"}</span>
          {!trash ? <small>{post.seo_title && post.meta_description ? "SEO configurado" : "SEO pendiente"}</small> : null}
        </div>
        <div className="news-row-actions">
          {trash ? <><NewsTrashButton post={post} operation="restore" onSuccess={setFeedback} /><NewsTrashButton post={post} operation="delete" onSuccess={setFeedback} /></> : <>
            <Link className="workspace-icon" href={`/admin/crear-blog/${post.id}`} title="Editar" aria-label={`Editar: ${post.title}`}><Pencil size={17} /></Link>
            {post.status === "published" ? <Link className="workspace-icon" href={`/noticias/${post.slug}`} target="_blank" rel="noopener" title="Ver publicación" aria-label={`Ver: ${post.title}`}><ExternalLink size={17} /></Link> : null}
            <NewsTrashButton post={post} operation="trash" onSuccess={setFeedback} compact />
          </>}
        </div>
      </article>)}
    </div> : null}
    {pages > 1 ? <div className="admin-pagination"><button type="button" className="button button-secondary" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Anterior</button><span>Página {currentPage} de {pages}</span><button type="button" className="button button-secondary" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>Siguiente</button></div> : null}
  </section>;
}
