import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { formatCategoryLabel } from "@/v2/lib/categories";
import { getCategoryCounts } from "@/v2/lib/schemes";
import { toSlug } from "@/v2/lib/states";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "categories" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/categories" },
  };
}

export default async function CategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("categories");
  const counts = await getCategoryCounts();
  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const descriptions = t.raw("descriptions") as Record<string, string>;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <p className="text-sm font-medium" style={{ color: "var(--brand)" }}>{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-2xl text-sm sm:text-base" style={{ color: "var(--muted)" }}>{t("subtitle", { total })}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {counts.map(({ category, count }) => {
          const slug = toSlug(category);
          const label = formatCategoryLabel(category);
          return (
            <Link
              key={category}
              href={`/categories/${slug}`}
              aria-label={t("browsePage", { category: label })}
              className="flex min-h-44 min-w-0 flex-col rounded-2xl border p-5 transition-shadow hover:shadow-sm active:scale-[0.99]"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <h2 className="break-words text-lg font-semibold leading-snug">{label}</h2>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{descriptions[slug] ?? descriptions.default}</p>
              <span className="mt-auto inline-flex min-h-11 items-center text-sm font-medium" style={{ color: "var(--brand)" }}>{t("schemes", { count })}</span>
            </Link>
          );
        })}
      </div>

      <Link href="/" className="mt-8 inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-medium" style={{ borderColor: "var(--line)", color: "var(--brand)" }}>{t("viewAll")}</Link>
    </main>
  );
}
