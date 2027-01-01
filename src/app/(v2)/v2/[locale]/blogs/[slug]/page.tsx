import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { getArticleBySlug } from "@/v2/lib/articles";

export const dynamic = "force-dynamic";

function formatDate(value: string | null, locale: string) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = await getArticleBySlug(slug);
  const t = await getTranslations({ locale, namespace: "articles" });
  if (!article || article.type !== "guide") return { title: t("guidesMetaTitle") };
  return {
    title: article.title,
    description: article.summary ?? undefined,
    alternates: { canonical: `/blogs/${slug}` },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [article, t, tb] = await Promise.all([getArticleBySlug(slug), getTranslations("articles"), getTranslations("breadcrumb")]);
  if (!article || article.type !== "guide") notFound();

  const published = formatDate(article.published_at, locale);
  const checked = formatDate(article.last_verified_at, locale);
  const bodyParagraphs = (article.body ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary ?? undefined,
    datePublished: article.published_at ?? undefined,
    dateModified: article.last_verified_at ?? article.updated_at,
    publisher: { "@type": "Organization", name: "Udyam Veda", url: "https://udyamveda.in" },
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label={t("breadcrumbGuides")} className="flex flex-wrap items-center text-sm" style={{ color: "var(--muted)" }}>
        <Link href="/" className="inline-flex min-h-11 items-center hover:underline" style={{ color: "var(--muted)" }}>{tb("home")}</Link>
        <span aria-hidden="true" className="px-1">/</span>
        <Link href="/blogs" className="inline-flex min-h-11 items-center px-1 hover:underline" style={{ color: "var(--muted)" }}>{t("breadcrumbGuides")}</Link>
        <span aria-hidden="true" className="px-1">/</span>
        <span className="px-1">{article.title}</span>
      </nav>

      <div className="mt-5 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full px-2 py-1" style={{ background: "var(--brand2)", color: "var(--brand)" }}>{t("badgeGuide")}</span>
        {article.category && <span className="rounded-full border px-2 py-1" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{article.category}</span>}
      </div>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-serif), ui-serif, serif" }}>{article.title}</h1>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm" style={{ color: "var(--muted)" }}>
        {article.source && <span>{article.source}</span>}
        {published && <span>{t("published", { date: published })}</span>}
        {checked && <span>{t("sourceChecked", { date: checked })}</span>}
      </div>
      {article.summary && <p className="mt-6 text-lg leading-8" style={{ color: "var(--muted)" }}>{article.summary}</p>}

      {bodyParagraphs.length > 0 && (
        <div className="dashboard-panel mt-8 space-y-5 rounded-2xl border p-6">
          {bodyParagraphs.map((para, i) => (
            <p key={i} className="text-base leading-8" style={{ color: "var(--ink)" }}>{para}</p>
          ))}
        </div>
      )}

      {article.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <span key={tag} className="rounded-full border px-3 py-1 text-xs" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{tag}</span>
          ))}
        </div>
      )}

      {article.source_url && (
        <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-2" style={{ color: "var(--brand)" }}>
          {t("readOriginal")}
        </a>
      )}
    </main>
  );
}
