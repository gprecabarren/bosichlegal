"use client";

import { useActionState, useState } from "react";
import { Save, Trash2 } from "lucide-react";
import { saveCategoryAction } from "./category-actions";
import type { NewsCategory } from "@/types/news";

export function CategoryForm({ category }: { category?: NewsCategory }) {
  const [state, action, pending] = useActionState(saveCategoryAction, null);
  const [title, setTitle] = useState(category?.title ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [description, setDescription] = useState(category?.description ?? "");

  return <form action={action} className="admin-form category-form" id={category ? `categoria-${category.id}` : undefined} onSubmit={event => {
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.value === "delete" && !window.confirm("¿Eliminar esta categoría? Sus noticias se conservarán sin categoría.")) event.preventDefault();
  }}>
    {category ? <input type="hidden" name="id" value={category.id} /> : null}
    <h3>{category ? category.title : "Nueva categoría"}</h3>
    <div className="form-grid">
      <label>Nombre<input name="title" value={title} onChange={event => setTitle(event.target.value)} required minLength={2} maxLength={80} /></label>
      <label>Identificador en el enlace<input name="slug" value={slug} onChange={event => setSlug(event.target.value)} maxLength={80} placeholder="Automático" /></label>
    </div>
    <label>Descripción<textarea name="description" rows={2} value={description} onChange={event => setDescription(event.target.value)} maxLength={320} /></label>
    <div className="news-list-actions">
      <button className="button" type="submit" disabled={pending}><Save size={16} />{category ? "Guardar" : "Crear categoría"}</button>
      {category ? <button className="danger-button" type="submit" name="operation" value="delete" disabled={pending} formNoValidate><Trash2 size={16} />Eliminar</button> : null}
    </div>
    {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "admin-success" : "admin-error"}>{state.message}</p> : null}
  </form>;
}
