import { getTranslations } from "next-intl/server";
import { SchemeExplorer } from "@/v2/components/scheme-explorer";
import type { SchemeFilters } from "@/v2/lib/types";

export const metadata = { title: "State support | UdyamVeda", robots: { index: false, follow: false } };

export default async function StateSupportPage({ searchParams }: { searchParams: Promise<Partial<Record<keyof SchemeFilters, string>> & { page?: string }> }) {
  const t = await getTranslations("dashboard");
  return <SchemeExplorer searchParams={searchParams} basePath="/dashboard/state-support" defaults={{ coverage: "state" }} title={t("navStateSupport")} description={t("stateSupportDesc")} />;
}
