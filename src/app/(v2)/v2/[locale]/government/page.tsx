import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-static";

type Portal = { name: string; description: string; tags: string; url: string };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "government" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/government" },
  };
}

export default async function GovernmentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("government");
  const portals = Object.values(t.raw("portals") as Record<string, Portal>);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <p className="text-sm font-medium" style={{ color: "var(--brand)" }}>{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-2xl text-sm sm:text-base" style={{ color: "var(--muted)" }}>{t("subtitle")}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {portals.map(portal => (
          <article key={portal.url} className="flex min-w-0 flex-col rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h2 className="break-words text-lg font-semibold leading-snug">{portal.name}</h2>
            <p className="mt-2 text-sm leading-7" style={{ color: "var(--muted)" }}>{portal.description}</p>
            <p className="mt-4 text-xs" style={{ color: "var(--brand)" }}>{portal.tags}</p>
            <a
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex min-h-11 items-center pt-3 text-sm font-medium"
              style={{ color: "var(--brand)" }}
            >
              {t("visitPortal")}
            </a>
          </article>
        ))}
      </div>
    </main>
  );
}
