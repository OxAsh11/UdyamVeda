import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { getStateCounts } from "@/v2/lib/schemes";
import { isStateSlug, stateSlugs, toSlug } from "@/v2/lib/states";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "states" });
  return {
    title: t("allMetaTitle"),
    description: t("allMetaDescription"),
    alternates: { canonical: "/states" },
  };
}

export default async function StatesIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("states");
  const stateCounts = await getStateCounts();
  const names = t.raw("names") as Record<string, string>;
  const countsBySlug = new Map<string, number>();

  for (const [state, count] of Object.entries(stateCounts)) {
    if (state === "central") continue;
    const slug = toSlug(state);
    if (isStateSlug(slug)) countsBySlug.set(slug, count);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <p className="text-sm font-medium" style={{ color: "var(--brand)" }}>{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("allTitle")}</h1>
      <p className="mt-3 max-w-2xl text-sm sm:text-base" style={{ color: "var(--muted)" }}>{t("allSubtitle")}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stateSlugs.map(slug => (
          <Link
            key={slug}
            href={`/states/${slug}`}
            className="flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-shadow hover:shadow-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="min-w-0 break-words text-sm font-medium">{names[slug] ?? slug}</span>
            <span className="shrink-0 text-xs" style={{ color: "var(--muted)" }}>{t("count", { count: countsBySlug.get(slug) ?? 0 })}</span>
          </Link>
        ))}
      </div>

      <Link href="/" className="mt-8 inline-flex min-h-11 items-center text-sm" style={{ color: "var(--muted)" }}>{t("backToAll")}</Link>
    </main>
  );
}
