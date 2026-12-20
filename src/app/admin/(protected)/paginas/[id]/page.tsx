import { notFound } from "next/navigation";
import { getSiteContent } from "@/lib/content";
import { getStaticPage } from "@/lib/page-content";
import { StaticPageEditor } from "../../../StaticPageEditor";

export default async function AdminStaticPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ vista?: string }> }) {
  const page = getStaticPage((await params).id);
  if (!page) notFound();
  const mode = (await searchParams).vista === "seo" ? "seo" : "content";
  return <StaticPageEditor key={page.id + mode} pageId={page.id} initialTab={mode} content={await getSiteContent()} />;
}
