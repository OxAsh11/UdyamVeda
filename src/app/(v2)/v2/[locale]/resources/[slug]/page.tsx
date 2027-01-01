import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/v2/i18n/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getArticle, getPublishedGuideSlugs, getRelatedArticles } from "@/v2/lib/articles";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const slugs = await getPublishedGuideSlugs();
  return slugs.map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  return { title: article?.title ?? "Guide", alternates: { canonical: "/resources/" + slug } };
}

function formatDate(value: string | null, locale: string) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" });
}

function bodyParagraphs(body: string | null) {
  return (body ?? "").split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
}

export default async function ResourceDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("resources");
  const article = await getArticle(slug);
  if (!article) notFound();
  const [related, currentLocale] = await Promise.all([getRelatedArticles(article.id), getLocale()]);
  const published = formatDate(article.published_at ?? article.created_at, currentLocale);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-5">
      <Link href="/resources" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold dashboard-muted hover:underline"><ArrowLeft size={16} />{t("backToList")}</Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{article.title}</h1>
      {published && <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{t("published", { date: published })}</p>}
      {article.source_url && <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="dashboard-primary-button mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold">{t("source")} <ArrowUpRight size={15} /></a>}
      <div className="dashboard-panel mt-8 space-y-5 rounded-2xl border p-6 text-base leading-8">
        {bodyParagraphs(article.body).map((paragraph, index) => <p key={index} className="whitespace-pre-line">{paragraph}</p>)}
      </div>
      {related.length > 0 && <section className="mt-12">
        <h2 className="text-xl font-semibold">{t("related")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">{related.map(item => (
          <article key={item.id} className="dashboard-panel rounded-2xl border p-5">
            <h3 className="text-base font-semibold leading-snug"><Link href={"/resources/" + item.slug}>{item.title}</Link></h3>
            {item.summary && <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{item.summary}</p>}
          </article>
        ))}</div>
      </section>}
    </main>
  );
}
