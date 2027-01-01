import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-static";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "methodology" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function MethodologyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("methodology");
  const steps = [
    [t("researchTitle"), t("researchBody")],
    [t("reviewTitle"), t("reviewBody")],
    [t("publicationTitle"), t("publicationBody")],
    [t("integrationTitle"), t("integrationBody")],
    [t("qualityTitle"), t("qualityBody")],
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5">
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{t("eyebrow")}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
      <p className="mt-5 text-lg leading-8" style={{ color: "var(--muted)" }}>{t("subtitle")}</p>

      <section className="mt-12 border-t pt-8" style={{ borderColor: "var(--line)" }}>
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{t("reviewHeading")}</h2>
        <ol className="mt-5 space-y-5">
          {steps.map(([title, body], index) => (
            <li key={title} className="flex gap-4">
              <span className="w-8 shrink-0 text-sm font-semibold" style={{ color: "var(--brand)" }}>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-7" style={{ color: "var(--muted)" }}>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 border-t pt-8" style={{ borderColor: "var(--line)" }}>
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{t("meaningHeading")}</h2>
        <p className="mt-4 leading-8">{t("meaningBody")}</p>
      </section>
    </main>
  );
}
