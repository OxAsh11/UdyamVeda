import { getTranslations } from "next-intl/server";
import { SchemeExplorer } from "@/v2/components/scheme-explorer";
import type { SchemeFilters } from "@/v2/lib/types";

export const metadata = { title: "Government schemes | UdyamVeda", robots: { index: false, follow: false } };

export default async function GovernmentSchemesPage({ searchParams }: { searchParams: Promise<Partial<Record<keyof SchemeFilters, string>> & { page?: string }> }) {
  const t = await getTranslations("dashboard");
  return <SchemeExplorer searchParams={searchParams} basePath="/dashboard/schemes" title={t("navGovSchemes")} description={t("govSchemesDesc")} />;
}
