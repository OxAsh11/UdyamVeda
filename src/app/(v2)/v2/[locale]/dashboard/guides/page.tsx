import { setRequestLocale } from "next-intl/server";
import { ArticleList } from "@/v2/components/dashboard/article-list";

export const dynamic = "force-dynamic";

export default async function DashboardGuidesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> }) {
  const { locale } = await params;
  const { page } = await searchParams;
  setRequestLocale(locale);
  return <ArticleList type="guide" basePath="/dashboard/guides" page={Math.max(1, Number(page) || 1)} />;
}
