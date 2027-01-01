import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { StaticPage } from "@/v2/components/static-page";

export const dynamic = "force-static";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return { title: t("termsMetaTitle") };
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  return (
    <StaticPage eyebrow={t("eyebrow")} title={t("termsTitle")}>
      <p>{t("termsP1")}</p>
      <p>{t("termsP2")}</p>
      <p>{t("termsP3")}</p>
    </StaticPage>
  );
}
