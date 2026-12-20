import { NewsForm } from "../../../AdminNews";
import { listNewsCategories } from "@/lib/news-categories";
import { requireAdmin } from "@/lib/auth";

export default async function NewNews() {
  await requireAdmin();
  const categories = await listNewsCategories();
  return <NewsForm categories={categories} />;
}
