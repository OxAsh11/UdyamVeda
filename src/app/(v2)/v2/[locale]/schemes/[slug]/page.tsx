import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { getSchemeBySlug } from "@/v2/lib/schemes";
import { createClient } from "@/v2/lib/supabase/server";
import { BookmarkButton } from "@/v2/components/schemes/bookmark-button";
import { createApplicationAction } from "@/app/(v2)/v2/[locale]/dashboard/applications/actions";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const s = await getSchemeBySlug(slug);
  const t = await getTranslations({ locale, namespace: "scheme" });
  if (!s) return { title: t("notFound") };
  return { title: s.seo_title || s.short_name || s.name, description: s.seo_description || s.summary || undefined, alternates: { canonical: `/schemes/${slug}` } };
}

function fmt(d: string | null, locale: string) { return d ? new Date(d).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) : null; }
function daysLeft(d: string | null) { if (!d) return null; return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000); }
function displayText(value: string | null | undefined) { return value && !value.includes("[object Object]") ? value : null; }

export default async function SchemeDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("scheme");
  const ts = await getTranslations("saved");
  const tb = await getTranslations("breadcrumb");
  const s = await getSchemeBySlug(slug);
  if (!s) notFound();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let initialSaved = false;
  if (user) {
    const { data: saved } = await supabase.from("saved_schemes").select("scheme_id").eq("user_id", user.id).eq("scheme_id", s.id).maybeSingle();
    initialSaved = Boolean(saved);
  }
  const left = daysLeft(s.closes_at);
  const portalUrl = s.official_url ?? s.apply_url ?? null;
  const checkedDate = s.last_verified_at ? fmt(s.last_verified_at, locale) : null;
  const facts = [
    [t("funding"), s.benefit_amount || s.benefit_type],
    [t("authority"), s.authority],
    [t("coverage"), s.coverage + (s.state ? ` (${s.state})` : "")],
    [t("status"), s.status + (s.is_rolling ? ` · ${t("rolling")}` : "")],
    [t("opens"), fmt(s.opens_at, locale)],
    [t("closes"), fmt(s.closes_at, locale)],
    [t("verified"), fmt(s.last_verified_at, locale)],
    [t("source"), s.source_name],
  ].filter(([, v]) => v);
  const summary = displayText(s.summary);
  const description = displayText(s.description);
  const fundingDetails = displayText(s.funding_details);
  const who = (s.who_can_apply ?? []).filter(item => displayText(item));
  const benefits = (s.benefits ?? []).filter(item => displayText(item));
  const steps = (s.how_to_apply ?? []).filter(item => displayText(item));
  const docs = s.documents ?? [];
  const faqs = s.faqs ?? [];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav aria-label={tb("schemes")} className="flex flex-wrap items-center text-sm" style={{color:"var(--muted)"}}>
        <Link href="/" className="inline-flex min-h-11 items-center" style={{color:"var(--muted)"}}>{tb("home")}</Link>
        <span aria-hidden="true" className="px-1">›</span>
        <Link href="/" className="inline-flex min-h-11 items-center px-1" style={{color:"var(--muted)"}}>{tb("schemes")}</Link>
        <span aria-hidden="true" className="px-1">›</span>
        <span className="px-1">{s.short_name || s.name}</span>
      </nav>
      <Link href="/" className="text-sm underline" style={{color:"var(--muted)"}}>{t("allSchemes")}</Link>

      <div className="mt-5 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full px-2 py-1" style={{background:"var(--brand2)", color:"var(--brand)"}}>{s.category}</span>
        <span className="rounded-full border px-2 py-1 capitalize" style={{borderColor:"var(--line)", color:"var(--muted)"}}>{s.status}</span>
        {s.coverage && <span className="rounded-full border px-2 py-1 capitalize" style={{borderColor:"var(--line)", color:"var(--muted)"}}>{s.coverage}{s.state ? ` · ${s.state}` : ""}</span>}
        {left !== null && left >= 0 && left <= 30 && <span className="rounded-full border px-2 py-1" style={{background:"var(--notice)", color:"var(--ink)", borderColor:"var(--line)"}}>{left === 1 ? t("closesIn_one", { count: left }) : t("closesIn_other", { count: left })}</span>}
      </div>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-sm font-medium" style={{color:"var(--muted)"}}>{s.authority || t("authorityFallback")}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight leading-tight">{s.name}</h1>
          <p className="mt-2 text-sm leading-6" style={{color:"var(--muted)"}}>
            {checkedDate && <>{t("sourceChecked", { date: checkedDate })} </>}
            {portalUrl
              ? t.rich("confirmPortalLinked", { link: (chunks) => <a href={portalUrl} target="_blank" rel="noopener noreferrer" className="underline" style={{color:"var(--brand)"}}>{chunks}</a> })
              : t("confirmPortal")}
          </p>
          {summary && <p className="mt-4 text-lg leading-8" style={{color:"var(--muted)"}}>{summary}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {(s.apply_url || s.official_url) && <a href={s.apply_url || s.official_url!} target="_blank" rel="noopener noreferrer" className="dashboard-primary-button inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm font-medium">{t("applyPortal")}</a>}
            {s.official_url && s.apply_url && <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="dashboard-secondary-button inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm font-medium">{t("officialSource")}</a>}
            {user ? (
              <form action={createApplicationAction}>
                <input type="hidden" name="scheme_slug" value={s.slug} />
                <button type="submit" className="dashboard-primary-button inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm font-medium">{t("trackButton")}</button>
              </form>
            ) : (
              <Link href="/login" className="dashboard-secondary-button inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm font-medium">{t("signInToTrack")}</Link>
            )}
            {user ? <BookmarkButton schemeId={s.id} initialSaved={initialSaved} /> : <span className="text-xs" style={{color:"var(--muted)"}}>{ts("signInToSave")}</span>}
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[[t("funding"), s.benefit_amount || s.benefit_type || t("seeSource")], [t("deadline"), s.is_rolling ? t("rollingOngoing") : (fmt(s.closes_at, locale) || t("seeSource"))], [t("verified"), fmt(s.last_verified_at, locale) || t("seeSource")]].map(([k,v]) => (
              <div key={k} className="dashboard-panel rounded-2xl border p-4">
                <div className="text-xs uppercase tracking-wide" style={{color:"var(--muted)"}}>{k}</div>
                <div className="mt-1 font-semibold">{v}</div>
              </div>
            ))}
          </div>

          {description && <section className="dashboard-panel mt-8 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("about")}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7" style={{color:"var(--muted)"}}>{description}</p>
          </section>}

          {who.length > 0 && <section className="dashboard-panel mt-6 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("whoCanApply")}</h2>
            <ul className="mt-4 space-y-3">{who.map((item, i) => <li key={i} className="flex gap-3 text-sm" style={{color:"var(--muted)"}}><span style={{color:"var(--brand)"}}>•</span><span>{item}</span></li>)}</ul>
          </section>}

          {(benefits.length > 0 || fundingDetails) && <section className="dashboard-panel mt-6 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("benefitsFunding")}</h2>
            {fundingDetails && <p className="mt-3 text-sm leading-7" style={{color:"var(--muted)"}}>{fundingDetails}</p>}
            {benefits.length > 0 && <ul className="mt-4 space-y-3">{benefits.map((item, i) => <li key={i} className="flex gap-3 text-sm" style={{color:"var(--muted)"}}><span style={{color:"var(--brand)"}}>•</span><span>{item}</span></li>)}</ul>}
          </section>}

          {steps.length > 0 && <section className="dashboard-panel mt-6 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("howToApply")}</h2>
            <ol className="mt-4 space-y-4">{steps.map((item, i) => (
              <li key={i} className="flex gap-4 text-sm"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold" style={{background:"var(--brand2)", color:"var(--brand)"}}>{i+1}</span><span style={{color:"var(--muted)"}} className="pt-1 leading-7">{item}</span></li>
            ))}</ol>
          </section>}

          {docs.length > 0 && <section className="dashboard-panel mt-6 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("documents")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{docs.map((d, i) => (
              <div key={i} className="rounded-xl border p-4" style={{borderColor:"var(--line)"}}>
                <div className="text-sm font-medium">{d.name}</div>
                {d.note && <div className="mt-1 text-xs" style={{color:"var(--muted)"}}>{d.note}</div>}
              </div>
            ))}</div>
          </section>}

          {s.selection_process && <section className="dashboard-panel mt-6 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("selectionProcess")}</h2>
            <p className="mt-3 text-sm leading-7" style={{color:"var(--muted)"}}>{s.selection_process}</p>
          </section>}

          {faqs.length > 0 && <section className="dashboard-panel mt-6 rounded-2xl border p-6">
            <h2 className="text-xl font-semibold">{t("faqs")}</h2>
            <div className="mt-4 space-y-5">{faqs.map((f, i) => (<div key={i}><div className="text-sm font-medium">{f.q}</div><div className="mt-1 text-sm leading-7" style={{color:"var(--muted)"}}>{f.a}</div></div>))}</div>
          </section>}

          <section className="dashboard-panel mt-6 rounded-2xl border p-6" style={{background:"var(--notice)"}}>
            <h2 className="font-semibold">{t("verifyBeforeApplying")}</h2>
            <p className="mt-2 text-sm leading-7" style={{color:"var(--muted)"}}>{t("verifyNote")}</p>
            {s.official_url && <a href={s.official_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium underline" style={{color:"var(--brand)"}}>{s.source_name || t("officialSource")}</a>}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="dashboard-panel sticky top-6 rounded-2xl border p-6">
            <h2 className="font-semibold">{t("keyFacts")}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              {facts.map(([k,v]) => (<div key={k}><dt className="text-xs uppercase tracking-wide" style={{color:"var(--muted)"}}>{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>))}
            </dl>
            {(s.official_url || s.apply_url) && <a href={s.apply_url || s.official_url!} target="_blank" rel="noopener noreferrer" className="dashboard-primary-button mt-6 block rounded-xl px-4 py-3 text-center text-sm font-medium">{t("goToPortal")}</a>}
          </div>
        </aside>
      </div>
    </div>
  );
}
