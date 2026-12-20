import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/Hero";
import { getSiteContent } from "@/lib/content";
import { listNewsPosts } from "@/lib/news";
import { listNewsCategories } from "@/lib/news-categories";
import { staticPageSeo } from "@/lib/static-page-seo";
import { getPageContent } from "@/lib/page-content";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ categoria?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> { return staticPageSeo({ title: "Noticias y análisis jurídico en Chile", description: "Actualidad jurídica, comentarios y publicaciones de Bosich Legal para personas y empresas en Chile. Revisa las fuentes y la fecha de cada artículo.", path: "/noticias", image: "/assets/site/services-hero.png", noindex: Boolean((await searchParams).categoria) }); }

function formatDate(value: string | null, noDate: string) {
  if (!value) return noDate;
  return new Intl.DateTimeFormat("es-CL", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value));
}

export default async function NewsPage({ searchParams }: Props) {
  const [content, allPosts, categories, { categoria }] = await Promise.all([getSiteContent(), listNewsPosts(), listNewsCategories().catch(() => []), searchParams]);
  const current = categories.find(item => item.slug === categoria);
  const posts = current ? allPosts.filter(post => post.category_id === current.id) : allPosts;
  const byCategory = new Map(categories.map(item => [item.id, item]));
  const { text } = getPageContent(content, "/noticias");

  return (
    <>
      <Hero
        eyebrow={text("eyebrow")}
        title={text("title")}
        text={text("description")}
        image={text("heroImage")}
        imageAlt={text("heroAlt")}
        compact
      />
      <section className="section news-index">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{text("listEyebrow")}</p>
            <h2>{text("listTitle")}</h2>
          </div>
        </div>
        {categories.length ? <nav className="news-category-filters" aria-label="Categorías de noticias">
          <Link href="/noticias" aria-current={!current ? "page" : undefined}>Todas</Link>
          {categories.map(category => <Link key={category.id} href={`/noticias?categoria=${category.slug}`} aria-current={current?.id === category.id ? "page" : undefined}>{category.title}</Link>)}
        </nav> : null}
        {current?.description ? <p className="news-category-description">{current.description}</p> : null}
        {posts.length === 0 ? (
          <div className="empty-state">
            <h3>{current ? "Sin noticias en esta categoría" : text("emptyTitle")}</h3>
            {current ? <Link className="back-link" href="/noticias">Ver todas las noticias</Link> : <p>{text("emptyText")}</p>}
          </div>
        ) : (
          <div className="news-grid">
            {posts.map((post) => (
              <article className="news-card" key={post.id}>
                {post.cover_image_url ? <img src={post.cover_image_url} alt={post.title} loading="lazy" decoding="async" /> : null}
                <div>
                  <time dateTime={post.published_at || post.created_at}>{formatDate(post.published_at || post.created_at || null, text("noDate"))}</time>
                  {post.category_id && byCategory.get(post.category_id) ? <span className="news-category-label">{byCategory.get(post.category_id)?.title}</span> : null}
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <Link href={`/noticias/${post.slug}`}>
                    {text("readButton")} <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
