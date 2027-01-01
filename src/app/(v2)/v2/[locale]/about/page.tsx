import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-static";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5">
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{t("eyebrow")}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
      <p className="mt-5 text-lg leading-8" style={{ color: "var(--muted)" }}>{t("intro")}</p>

      <section className="mt-12 border-t pt-8" style={{ borderColor: "var(--line)" }}>
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{t("beliefHeading")}</h2>
        <p className="mt-4 leading-8">{t("beliefBody")}</p>
      </section>

      <section className="mt-10 border-t pt-8" style={{ borderColor: "var(--line)" }}>
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{t("approachHeading")}</h2>
        <ul className="mt-5 space-y-5">
          <li className="border-l-2 pl-4" style={{ borderColor: "var(--brand)" }}>
            <h3 className="font-semibold">{t("sourceLedTitle")}</h3>
            <p className="mt-1 text-sm leading-7" style={{ color: "var(--muted)" }}>{t("sourceLedBody")}</p>
          </li>
          <li className="border-l-2 pl-4" style={{ borderColor: "var(--brand)" }}>
            <h3 className="font-semibold">{t("plainLanguageTitle")}</h3>
            <p className="mt-1 text-sm leading-7" style={{ color: "var(--muted)" }}>{t("plainLanguageBody")}</p>
          </li>
          <li className="border-l-2 pl-4" style={{ borderColor: "var(--brand)" }}>
            <h3 className="font-semibold">{t("separationTitle")}</h3>
            <p className="mt-1 text-sm leading-7" style={{ color: "var(--muted)" }}>{t("separationBody")}</p>
          </li>
          <li className="border-l-2 pl-4" style={{ borderColor: "var(--brand)" }}>
            <h3 className="font-semibold">{t("datedTitle")}</h3>
            <p className="mt-1 text-sm leading-7" style={{ color: "var(--muted)" }}>{t("datedBody")}</p>
          </li>
        </ul>
      </section>
    </main>
  );
}
