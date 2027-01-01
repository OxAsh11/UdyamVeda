import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { ArticleCard } from "@/v2/components/article-card";
import { getPublishedArticles } from "@/v2/lib/articles";

export const dynamic = "force-dynamic";

type SearchParams = { page?: string };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "articles" });
  return { title: t("newsMetaTitle"), description: t("newsMetaDesc"), alternates: { canonical: "/news" } };
}

export default async function NewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("articles");
  const page = Math.max(1, Number(sp.page) || 1);
  const { items, total, totalPages } = await getPublishedArticles("news", page);

  const pageHref = (p: number) => (p > 1 ? `/news?page=${p}` : "/news");

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-5">
      <p className="dashboard-eyebrow text-xs font-semibold uppercase tracking-wide">{t("newsEyebrow")}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-serif), ui-serif, serif" }}>{t("newsTitle")}</h1>
      <p className="mt-3 max-w-2xl text-sm md:text-base" style={{ color: "var(--muted)" }}>{t("newsSubtitle", { count: total })}</p>

      {items.length === 0 ? (
        <div className="dashboard-panel mt-10 rounded-2xl border border-dashed p-10 text-center">
          <p className="text-sm" style={{ color: "var(--muted)" }}>{t("noResults")}</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((article) => <ArticleCard key={article.id} article={article} />)}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-3" aria-label={t("newsTitle")}>
          <Link href={pageHref(Math.max(1, page - 1))} aria-disabled={page <= 1} className={`dashboard-secondary-button inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}>{t("previous")}</Link>
          <span className="text-sm" style={{ color: "var(--muted)" }}>{page} / {totalPages}</span>
          <Link href={pageHref(Math.min(totalPages, page + 1))} aria-disabled={page >= totalPages} className={`dashboard-secondary-button inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`}>{t("next")}</Link>
        </nav>
      )}
    </main>
  );
}
