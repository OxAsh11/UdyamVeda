import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import type { Article } from "@/v2/lib/types";

function formatDate(value: string | null, locale: string) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}

export async function ArticleCard({ article, basePath }: { article: Article; basePath?: string }) {
  const [t, locale] = await Promise.all([getTranslations("articles"), getLocale()]);
  const href = `${basePath ?? (article.type === "guide" ? "/blogs" : "/news")}/${article.slug}`;
  const badge = article.type === "guide" ? t("badgeGuide") : t("badgeNews");
  const summary = article.summary
    ? article.summary.length > 160
      ? `${article.summary.slice(0, 157).trimEnd()}...`
      : article.summary
    : null;
  const checked = formatDate(article.last_verified_at, locale);
  const published = formatDate(article.published_at, locale);

  return (
    <article className="flex h-full flex-col rounded-2xl border p-5 transition-shadow hover:shadow-sm" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full px-2 py-1" style={{ background: "var(--brand2)", color: "var(--brand)" }}>{badge}</span>
        {article.category && (
          <span className="rounded-full border px-2 py-1" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{article.category}</span>
        )}
      </div>
      <h2 className="mt-3 text-lg font-semibold leading-snug">
        <Link href={href} className="underline-offset-2 hover:underline" style={{ color: "var(--ink)" }}>{article.title}</Link>
      </h2>
      {summary && <p className="mt-2 text-sm leading-6" style={{ color: "var(--muted)" }}>{summary}</p>}
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs" style={{ color: "var(--muted)" }}>
        {article.source && <span>{article.source}</span>}
        {published && <span>{t("published", { date: published })}</span>}
        {checked && <span>{t("sourceChecked", { date: checked })}</span>}
      </div>
      {article.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {article.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full border px-2 py-1 text-[11px]" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{tag}</span>
          ))}
        </div>
      )}
    </article>
  );
}
