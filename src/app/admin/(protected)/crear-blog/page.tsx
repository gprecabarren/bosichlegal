import { NewsList } from "../../NewsList";
import { listAdminNewsPosts } from "@/lib/news";
import { listNewsCategories } from "@/lib/news-categories";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CreateBlogPage({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  await requireAdmin();
  const { vista } = await searchParams;
  const [posts, categories] = await Promise.allSettled([listAdminNewsPosts(), listNewsCategories()]);
  return <NewsList
    key={vista === "papelera" ? "trash" : "active"}
    posts={posts.status === "fulfilled" ? posts.value.map(({content_html: _body, ...summary}) => summary) : []}
    categories={categories.status === "fulfilled" ? categories.value : []}
    trash={vista === "papelera"}
    loadError={posts.status === "rejected" || categories.status === "rejected"}
  />;
}
