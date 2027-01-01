import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { SchemeCards } from "@/v2/components/scheme-explorer";
import { getStateSchemes } from "@/v2/lib/schemes";
import { isStateSlug } from "@/v2/lib/states";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; state: string }> }): Promise<Metadata> {
  const { locale, state } = await params;
  const t = await getTranslations({ locale, namespace: "states" });
  if (!isStateSlug(state)) return { title: t("notFoundTitle") };
  const names = t.raw("names") as Record<string, string>;
  const stateName = names[state] ?? state;
  return {
    title: t("metaTitle", { state: stateName }),
    description: t("metaDescription", { state: stateName }),
    alternates: { canonical: `/states/${state}` },
  };
}

export default async function StateHubPage({ params }: { params: Promise<{ locale: string; state: string }> }) {
  const { locale, state } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("states");
  if (!isStateSlug(state)) notFound();

  const names = t.raw("names") as Record<string, string>;
  const stateName = names[state] ?? state;
  const { items, total } = await getStateSchemes(stateName);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm" style={{ color: "var(--muted)" }}>{t("backToAll")}</Link>
      <p className="mt-6 text-sm font-medium" style={{ color: "var(--brand)" }}>{t("eyebrow")}</p>
      <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight sm:text-4xl">{t("title", { state: stateName })}</h1>
      <p className="mt-3 max-w-2xl text-sm sm:text-base" style={{ color: "var(--muted)" }}>{t("subtitle", { count: total, state: stateName })}</p>
      <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>{t("includingCentral")}</p>

      <div className="mt-6">
        {total === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <p className="font-medium">{t("noResults")}</p>
          </div>
        ) : (
          <SchemeCards items={items} />
        )}
      </div>
    </main>
  );
}
