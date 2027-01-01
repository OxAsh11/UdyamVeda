import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { SchemeCards } from "@/v2/components/scheme-explorer";
import { formatCategoryLabel } from "@/v2/lib/categories";
import { getCategoryCounts, getSchemesByCategory } from "@/v2/lib/schemes";
import { toSlug } from "@/v2/lib/states";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string }> }): Promise<Metadata> {
  const { locale, category } = await params;
  const t = await getTranslations({ locale, namespace: "categories" });
  const counts = await getCategoryCounts();
  const match = counts.find(item => toSlug(item.category) === category);
  if (!match) return { title: t("notFoundTitle") };
  const label = formatCategoryLabel(match.category);
  return {
    title: t("detailMetaTitle", { category: label }),
    description: t("detailMetaDescription", { category: label }),
    alternates: { canonical: `/categories/${category}` },
  };
}

export default async function CategoryDetailPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale, category } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("categories");
  const counts = await getCategoryCounts();
  const match = counts.find(item => toSlug(item.category) === category);
  if (!match) notFound();

  const label = formatCategoryLabel(match.category);
  const { items, total } = await getSchemesByCategory(match.category);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <Link href="/categories" className="inline-flex min-h-11 items-center text-sm" style={{ color: "var(--muted)" }}>{t("backToCategories")}</Link>
      <p className="mt-6 text-sm font-medium" style={{ color: "var(--brand)" }}>{t("detailEyebrow")}</p>
      <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight sm:text-4xl">{label}</h1>
      <p className="mt-3 text-sm sm:text-base" style={{ color: "var(--muted)" }}>{t("schemes", { count: total })}</p>

      <div className="mt-6">
        {total === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <p className="font-medium">{t("noResults")}</p>
          </div>
        ) : (
          <SchemeCards items={items} />
        )}
      </div>
    </main>
  );
}
