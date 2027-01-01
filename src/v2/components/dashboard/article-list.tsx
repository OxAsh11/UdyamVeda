import { getTranslations } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { ArticleCard } from "@/v2/components/article-card";
import { getPublishedArticles } from "@/v2/lib/articles";

type Props = { type: "guide" | "news"; basePath: string; page: number };

export async function ArticleList({ type, basePath, page }: Props) {
  const t = await getTranslations("articles");
  const { items, total, totalPages } = await getPublishedArticles(type, page);
  const k = type === "guide" ? "guides" : "news";
  const pageHref = (p: number) => (p > 1 ? `${basePath}?page=${p}` : basePath);

  return (
    <div className="dashboard-content mx-auto max-w-6xl p-4 sm:p-5 md:p-8">
      <p className="dashboard-eyebrow text-xs font-semibold uppercase tracking-wide">{t(`${k}Eyebrow`)}</p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{t(`${k}Title`)}</h1>
      <p className="dashboard-muted mt-2 max-w-2xl text-sm">{t(`${k}Subtitle`, { count: total })}</p>

      {items.length === 0 ? (
        <div className="dashboard-panel mt-8 rounded-2xl border border-dashed p-10 text-center">
          <p className="text-sm" style={{ color: "var(--muted)" }}>{t("noResults")}</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((article) => <ArticleCard key={article.id} article={article} basePath={basePath} />)}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-3" aria-label={t(`${k}Title`)}>
          <Link href={pageHref(Math.max(1, page - 1))} aria-disabled={page <= 1} className={`dashboard-secondary-button inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}>{t("previous")}</Link>
          <span className="text-sm" style={{ color: "var(--muted)" }}>{page} / {totalPages}</span>
          <Link href={pageHref(Math.min(totalPages, page + 1))} aria-disabled={page >= totalPages} className={`dashboard-secondary-button inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`}>{t("next")}</Link>
        </nav>
      )}
    </div>
  );
}
