import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listNewsCategories } from "@/lib/news-categories";
import { CategoryForm } from "../../../CategoryForm";

export default async function NewsCategoriesPage() {
  await requireAdmin();
  const categories = await listNewsCategories();
  return <section className="category-workspace">
    <div className="editor-section-heading"><div><Link href="/admin/crear-blog" className="back-link"><ArrowLeft size={16} />Noticias</Link><h2>Categorías</h2></div></div>
    <CategoryForm />
    {categories.map(category => <CategoryForm key={category.id} category={category} />)}
  </section>;
}
