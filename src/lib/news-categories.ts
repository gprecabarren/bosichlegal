import "server-only";
import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { NewsCategory } from "@/types/news";

export const listNewsCategories = cache(async (): Promise<NewsCategory[]> => {
  const { data, error } = await getSupabaseAdmin()?.from("news_categories").select("id,title,slug,description").order("title") ?? {};
  if (error) throw new Error("No se pudieron cargar las categorías.");
  return data ?? [];
});
