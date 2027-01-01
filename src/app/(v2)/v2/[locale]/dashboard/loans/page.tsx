import { redirect } from "@/v2/i18n/navigation";

// Retired section: kept so old bookmarks land on the full scheme list.
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/dashboard/schemes", locale });
}
