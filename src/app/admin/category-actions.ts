"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/news";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { NewsMutationState } from "@/types/news";

export async function saveCategoryAction(_: NewsMutationState, form: FormData): Promise<NewsMutationState> {
  try {
    await requireAdmin();
    const db = getSupabaseAdmin();
    if (!db) throw new Error();
    const id = String(form.get("id") || "");
    const title = String(form.get("title") || "").trim();
    const slug = slugify(String(form.get("slug") || "").trim() || title).slice(0, 80).replace(/-+$/, "");
    const description = String(form.get("description") || "").trim();
    if (form.get("operation") === "delete" && !id) throw new Error();
    const deleting = form.get("operation") === "delete";
    if (!deleting && (title.length < 2 || title.length > 80 || !slug || description.length > 320)) {
      return { ok: false, message: "Revisa el nombre, el enlace y la descripción." };
    }
    const table = db.from("news_categories");
    const fields = { title, slug, description };
    const query = deleting ? table.delete().eq("id", id) : id ? table.update(fields).eq("id", id) : table.insert(fields);
    const { error } = await query.select("id").single();
    if (error?.code === "23505") return { ok: false, message: "Ya existe una categoría con ese enlace." };
    if (error) throw error;
    revalidatePath("/admin/crear-blog", "layout");
    revalidatePath("/noticias", "layout");
    return { ok: true, message: deleting ? "Categoría eliminada. Las noticias se conservaron." : "Categoría guardada." };
  } catch {
    return { ok: false, message: "No se pudo guardar el cambio. Revisa la sesión y vuelve a intentarlo." };
  }
}
