import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SchemeExplorer } from "@/v2/components/scheme-explorer";
import { getDashboardSchemeCounts } from "@/v2/lib/schemes";
import type { SchemeFilters } from "@/v2/lib/types";

export const dynamic = "force-dynamic";

type HomeSearchParams = Partial<Record<keyof SchemeFilters, string>> & { page?: string; view?: string; month?: string };

// Any of these makes the view a filtered/derived page: keep it out of the index.
const FILTER_KEYS = ["q", "category", "status", "coverage", "benefit_type", "authority", "deadline", "sort", "view", "month", "topic"] as const;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<HomeSearchParams> }): Promise<Metadata> {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const [t, counts] = await Promise.all([getTranslations({ locale, namespace: "home" }), getDashboardSchemeCounts()]);
  const count = (counts.total ?? 0).toLocaleString("en-IN");
  const filtered = FILTER_KEYS.some(key => sp[key]);
  const pageNumber = Number(sp.page);
  const base = `/${locale}`;
  const canonical = !filtered && pageNumber > 1 ? `${base}?page=${pageNumber}` : base;
  return {
    title: counts.total ? t("metaTitle", { count }) : t("title"),
    description: counts.total ? t("metaDescription", { count }) : t("description"),
    alternates: { canonical },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Home({ searchParams }: { searchParams: Promise<HomeSearchParams> }) {
  const t = await getTranslations("home");
  return (
    <main>
      <SchemeExplorer
        searchParams={searchParams}
        title={t("title")}
        description={t("description")}
      />
    </main>
  );
}
