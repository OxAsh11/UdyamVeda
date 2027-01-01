import type { Metadata } from "next";
import { Link } from "@/v2/i18n/navigation";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
  Landmark,
  Lightbulb,
  Bookmark,
  ChevronRight,
} from "lucide-react";
import { getPublishedSchemes, getEligibilityMatches } from "@/v2/lib/schemes";
import type { SchemeMatch } from "@/v2/lib/schemes";
import { createClient, getUser } from "@/v2/lib/supabase/server";
import { getActiveBusiness } from "@/v2/lib/businesses";
import { COMPLIANCE_ITEMS } from "@/v2/lib/constants";
import { getApplications } from "@/v2/lib/applications";

export const metadata: Metadata = {
  title: "Business dashboard",
  description: "Explore source-linked government schemes and support for Indian businesses.",
  alternates: { canonical: "/dashboard" },
};

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const tc = await getTranslations("compliance");
  const ta = await getTranslations("applications");

  const supabase = await createClient();
  const user = await getUser();
  const business = user ? await getActiveBusiness(user.id) : null;
  const sector = business?.sector ?? "";
  const state = business?.state ?? "";

  const [{ items: openSchemes }, matched, savedRows, applications] = await Promise.all([
    getPublishedSchemes({ page: 1, status: "open" }),
    sector || state ? getPublishedSchemes({ page: 1, sector, state }) : Promise.resolve({ items: [] as Awaited<ReturnType<typeof getPublishedSchemes>>["items"] }),
    user ? supabase.from("saved_schemes").select("scheme_id, schemes(*)").eq("user_id", user.id).order("saved_at", { ascending: false }).limit(6) : Promise.resolve({ data: [] as unknown[] }),
    user ? getApplications(user.id) : Promise.resolve([] as Awaited<ReturnType<typeof getApplications>>),
  ]);
  const matchedItems = matched.items ?? [];
  const matchMap = (user && business && matchedItems.length > 0) ? await getEligibilityMatches(matchedItems.map(s=>s.slug), business as unknown as Record<string, string | null | undefined>) : new Map<string, SchemeMatch>();
  const score = (slug: string) => { const m = matchMap.get(slug); if(!m) return 0; return (m.status === "match" ? 10 : m.status === "partial" ? 2 : 0) + m.matched.length + (m.boosts?.length ?? 0); };
  const matchedSchemes = matchedItems.slice().sort((a,b)=>score(b.slug)-score(a.slug)).slice(0, 6);
  const forYouCount = matchedSchemes.filter(s => { const m = matchMap.get(s.slug); return m && (m.status === "match" || (m.boosts?.length ?? 0) > 0); }).length;
  const savedSchemes = ((savedRows.data ?? []) as Array<{ schemes: unknown }>).map(row => row.schemes).filter(Boolean) as Awaited<ReturnType<typeof getPublishedSchemes>>["items"];
  const matchedHref = "/schemes?sector=" + encodeURIComponent(sector) + "&state=" + encodeURIComponent(state);
  const complianceDone = business?.compliance_done ?? [];
  const complianceTotal = COMPLIANCE_ITEMS.length;
  const complianceCompleted = COMPLIANCE_ITEMS.filter((item) => complianceDone.includes(item.id)).length;
  const complianceScore = Math.round((complianceCompleted / complianceTotal) * 100);
  type NextStep = { key: string; href: string; title: string; meta?: string };
  const nextSteps: NextStep[] = [];
  if (business && (!sector || !state)) nextSteps.push({ key: "profile", href: "/dashboard/settings", title: t("completeProfile") });
  for (const app of applications.filter(a => a.status === "started" || a.status === "submitted").slice(0, 2)) {
    nextSteps.push({ key: "app-" + app.id, href: "/dashboard/applications/" + app.id, title: app.scheme_name, meta: ta("status" + app.status.charAt(0).toUpperCase() + app.status.slice(1)) });
  }
  const pendingCompliance = COMPLIANCE_ITEMS.filter(item => !complianceDone.includes(item.id)).sort((a, b) => Number(b.unlocks_schemes) - Number(a.unlocks_schemes));
  for (const item of pendingCompliance) nextSteps.push({ key: "c-" + item.id, href: "/dashboard/compliance", title: tc("item." + item.id) });
  nextSteps.splice(4);
  const complianceBarColor = complianceScore < 40 ? "bg-red-500" : complianceScore < 70 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="dashboard-content mx-auto max-w-[1500px] p-4 sm:p-5 md:p-8">
      <h1 className="sr-only">{t("title")}</h1>

      {user && business && (
        <section id="next-steps" aria-labelledby="next-steps-title" className="dashboard-panel mb-6 rounded-2xl border p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="dashboard-eyebrow text-xs font-bold uppercase tracking-[0.16em]">{t("yourNextMove")}</p>
              <h2 id="next-steps-title" className="dashboard-ink mt-1 break-words text-xl font-bold">{business.business_name || t("yourBusiness")}</h2>
            </div>
            <div className="text-right">
              <p className="dashboard-ink text-2xl font-extrabold leading-none">{complianceScore}%</p>
              <p className="dashboard-muted mt-1 text-xs">{tc("widgetTitle")} · {tc("scoreLabel", { completed: complianceCompleted, total: complianceTotal })}</p>
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full dashboard-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={complianceScore} aria-label={tc("widgetTitle")}>
            <div className={`h-full rounded-full ${complianceBarColor}`} style={{ width: `${complianceScore}%` }} />
          </div>
          {nextSteps.length > 0 ? (
            <ol className="mt-4 grid gap-2">
              {nextSteps.map((step, index) => (
                <li key={step.key}>
                  <Link href={step.href} className="dashboard-result-row flex min-h-11 items-center gap-3 rounded-xl border p-3.5 transition hover:border-indigo-300">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full dashboard-accent-chip text-xs font-bold" aria-hidden="true">{index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="dashboard-ink block text-sm font-semibold">{step.title}</span>
                      {step.meta && (
                        <span className="mt-1 flex flex-wrap gap-2 text-[11px] font-semibold">
                          {step.meta && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">{step.meta}</span>}
                        </span>
                      )}
                    </span>
                    <ChevronRight size={18} className="dashboard-muted shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="dashboard-muted mt-4 text-sm">{tc("scoreHigh")}</p>
          )}
          <Link href="/dashboard/compliance" className="mt-3 inline-flex min-h-11 items-center text-xs font-bold text-indigo-600">{tc("title")} <ArrowRight size={13} className="ml-1" /></Link>
        </section>
      )}

      {(sector || state) && (
        <section className="dashboard-panel mb-6 rounded-2xl border p-5 md:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="dashboard-eyebrow text-xs font-bold uppercase tracking-[0.16em]">{t("matchedForYou")}</p>
              <h2 className="dashboard-ink mt-1 text-xl font-bold">{business?.business_name ?? t("yourBusiness")}</h2>{forYouCount > 0 ? <p className="dashboard-muted mt-1 text-xs">{t("forYouHint")}</p> : null}
            </div>
            <Link href={matchedHref} className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-600">{t("seeAllMatched")} <ArrowRight size={14} className="ml-1" /></Link>
          </div>
          {matchedSchemes.length > 0 ? <div className="grid gap-3 md:grid-cols-2">{matchedSchemes.map(scheme => (
            <Link key={scheme.id} href={"/schemes/" + scheme.slug} className="dashboard-result-row flex items-center justify-between gap-3 rounded-xl border p-4 transition hover:border-indigo-300">
              <div className="min-w-0">
              <h3 className="dashboard-ink text-sm font-bold">{scheme.short_name || scheme.name}</h3>
              <p className="dashboard-muted mt-1 text-[11px]">{scheme.authority || "Government authority"}</p>
              </div>
              <ChevronRight size={18} className="dashboard-muted shrink-0" aria-hidden="true" />
            </Link>
          ))}</div> : <p className="dashboard-muted text-sm">{t("matchedEmpty")}</p>}
        </section>
      )}

      {user && savedSchemes.length === 0 && (
        <Link href="/dashboard/saved" className="dashboard-panel mb-6 flex min-h-11 items-center justify-between gap-3 rounded-2xl border p-5 transition hover:border-indigo-300 md:p-6">
          <span className="flex items-center gap-2"><Bookmark size={17} className="text-indigo-600" /><h2 className="dashboard-ink text-xl font-bold">{t("savedSchemes")}</h2></span>
          <ChevronRight size={18} className="dashboard-muted shrink-0" aria-hidden="true" />
        </Link>
      )}

      {user && savedSchemes.length > 0 && (
        <section className="dashboard-panel mb-6 rounded-2xl border p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2"><Bookmark size={17} className="text-indigo-600" /><h2 className="dashboard-ink text-xl font-bold">{t("savedSchemes")}</h2></div>
            <Link href="/dashboard/saved" className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-600">{t("viewAll")} <ArrowRight size={14} className="ml-1" /></Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">{savedSchemes.map(scheme => (
            <Link key={scheme.id} href={"/schemes/" + scheme.slug} className="dashboard-result-row flex items-center justify-between gap-3 rounded-xl border p-4 transition hover:border-indigo-300">
              <div className="min-w-0">
              <h3 className="dashboard-ink text-sm font-bold">{scheme.short_name || scheme.name}</h3>
              <p className="dashboard-muted mt-1 text-[11px]">{scheme.authority || "Government authority"}</p>
              </div>
              <ChevronRight size={18} className="dashboard-muted shrink-0" aria-hidden="true" />
            </Link>
          ))}</div>
        </section>
      )}
          <section className="dashboard-panel rounded-2xl border p-5 md:p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div><div className="flex items-center gap-2"><Landmark size={17} className="text-orange-500" /><h2 className="dashboard-ink font-bold">{t("openSchemes")}</h2></div><p className="dashboard-muted mt-1 text-xs">{t("openSchemesNote")}</p></div>
              <Link href="/dashboard/schemes?status=open" className="inline-flex min-h-11 items-center text-xs font-semibold text-indigo-600">{t("seeAll")}</Link>
            </div>
            {openSchemes.length > 0 ? <div className="space-y-3">
              {openSchemes.slice(0, 3).map(scheme => <Link key={scheme.id} href={`/schemes/${scheme.slug}`} className="dashboard-result-row flex items-center gap-3 rounded-xl border p-4 transition hover:border-indigo-300">
                <div className="flex min-w-0 flex-1 items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl dashboard-surface dashboard-accent-text shadow-sm"><Landmark size={17} /></div><div className="min-w-0"><h3 className="dashboard-ink text-sm font-bold">{scheme.short_name || scheme.name}</h3><p className="dashboard-muted mt-1 truncate text-[11px]">{scheme.authority || "Government authority"}{scheme.state ? ` · ${scheme.state}` : ""}</p></div></div>
                <ChevronRight size={18} className="dashboard-muted shrink-0" aria-hidden="true" />
              </Link>)}
            </div> : <div className="rounded-xl border border-dashed dashboard-muted p-5 text-sm"><div className="flex items-center gap-2 font-semibold dashboard-accent-text"><Lightbulb size={16} /> {t("exploreOpportunities")}</div><p className="mt-2 text-xs leading-5 dashboard-muted">{t("exploreOpportunitiesCopy")}</p><Link href="/dashboard/schemes" className="mt-3 inline-flex min-h-11 items-center text-xs font-bold dashboard-accent-text">{t("browseSchemes")} <ArrowRight size={13} className="ml-1" /></Link></div>}
          </section>
    </div>
  );
}
