import { notFound } from "next/navigation";
import { NewsForm } from "../../../AdminNews";
import { getAdminNewsPost } from "@/lib/news";
import { sanitizeNewsHtml } from "@/lib/news-html";
import { listNewsCategories } from "@/lib/news-categories";

export default async function EditNews({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getAdminNewsPost(id);
  if (!post) notFound();
  const categories = await listNewsCategories();
  return <NewsForm post={{ ...post, content_html: sanitizeNewsHtml(post.content_html) }} categories={categories} />;
}
