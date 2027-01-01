import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";

export const dynamic = "force-static";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "resources" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/resources" },
  };
}

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("resources");
  const sections = [
    { title: t("govPortalsTitle"), description: t("govPortalsDesc"), href: "/government" },
    { title: t("guidesTitle"), description: t("guidesDesc"), href: "/blogs" },
    { title: t("newsTitle"), description: t("newsDesc"), href: "/news" },
    { title: t("schemesTitle"), description: t("schemesDesc"), href: "/" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <p className="dashboard-eyebrow text-sm font-medium">{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-2xl text-sm sm:text-base" style={{ color: "var(--muted)" }}>{t("subtitle")}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map(section => (
          <article key={section.href} className="dashboard-panel flex min-w-0 flex-col rounded-2xl border p-5">
            <h2 className="break-words text-lg font-semibold leading-snug">{section.title}</h2>
            <p className="mt-2 text-sm leading-7" style={{ color: "var(--muted)" }}>{section.description}</p>
            <Link href={section.href} className="dashboard-secondary-button mt-4 inline-flex min-h-11 w-fit items-center rounded-xl px-4 text-sm font-medium">
              {t("browse")}
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
