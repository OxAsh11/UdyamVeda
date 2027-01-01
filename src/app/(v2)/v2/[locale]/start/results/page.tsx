import type { Metadata } from "next";
import { Link } from "@/v2/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { getPublishedSchemes } from "@/v2/lib/schemes";
import type { Scheme } from "@/v2/lib/types";

export const metadata: Metadata = { title: "Your scheme matches" };

type SearchParams = { sector?: string; stage?: string; state?: string };

function scoreScheme(scheme: Scheme, sector: string, state: string) {
  let score = 0;
  if (scheme.category === sector || scheme.benefit_type === sector) score += 2;
  const target = (scheme as Scheme & { target_sector?: string | null }).target_sector;
  if (target === sector) score += 2;
  if (scheme.state === state || scheme.coverage === "central") score += 1;
  return score;
}

function SchemeResultCard({ scheme }: { scheme: Scheme }) {
  return (
    <Link href={"/schemes/" + scheme.slug} className="block min-w-0 rounded-2xl border p-5 transition-shadow hover:shadow-sm" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
      <h3 className="text-lg font-semibold leading-snug">{scheme.short_name || scheme.name}</h3>
      <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{[scheme.authority, scheme.benefit_type].filter(Boolean).join(" ? ")}</p>
      <span className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold" style={{ color: "var(--brand)" }}><ArrowRight size={14} className="ml-1" /></span>
    </Link>
  );
}

export default async function StartResults({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("startResults");
  const { sector = "", state = "" } = await searchParams;
  const { items } = await getPublishedSchemes({ sector, state, page: 1 });
  const strong = items.filter(scheme => scoreScheme(scheme, sector, state) >= 2);
  const explore = items.filter(scheme => scoreScheme(scheme, sector, state) === 1);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      {items.length < 3 && <p className="mt-3 rounded-xl border p-4 text-sm" style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--muted)" }}>{t("noStrong")}</p>}
      <section className="mt-8">
        <h2 className="text-xl font-semibold">{t("strong")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{strong.map(scheme => <SchemeResultCard key={scheme.id} scheme={scheme} />)}</div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">{t("explore")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{explore.map(scheme => <SchemeResultCard key={scheme.id} scheme={scheme} />)}</div>
      </section>
      <div className="mt-10 flex flex-wrap gap-3 rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "var(--brand2)" }}>
        <Link href="/signup" className="dashboard-primary-button inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold">{t("cta")}</Link>
        <Link href="/start" className="inline-flex min-h-11 items-center rounded-xl border px-5 text-sm font-semibold" style={{ borderColor: "var(--line)" }}>{t("refine")}</Link>
      </div>
    </main>
  );
}
