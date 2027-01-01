import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { redirect } from "@/v2/nav/server";
import { Link } from "@/v2/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { NotesEditor } from "@/v2/components/dashboard/notes-editor";
import { StatusStepper } from "@/v2/components/dashboard/status-stepper";
import { TaskChecklist } from "@/v2/components/dashboard/task-checklist";
import { getApplication } from "@/v2/lib/applications";
import { getSchemeBySlug } from "@/v2/lib/schemes";
import { createClient } from "@/v2/lib/supabase/server";

export const metadata: Metadata = { title: "Application" };

function formatDate(value: string | null | undefined, locale: string) {
  return value ? new Date(value).toLocaleDateString(locale) : null;
}

export default async function ApplicationDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("applications");
  const ts = await getTranslations("scheme");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);
  const app = await getApplication(id, user.id);
  if (!app) notFound();
  const scheme = app.scheme_slug ? await getSchemeBySlug(app.scheme_slug) : null;
  const facts: [string, string | null | undefined][] = scheme ? [
    [ts("funding"), scheme.benefit_amount || scheme.benefit_type],
    [ts("authority"), scheme.authority],
    [ts("coverage"), scheme.coverage + (scheme.state ? ` (${scheme.state})` : "")],
    [ts("deadline"), scheme.is_rolling ? ts("rollingOngoing") : formatDate(scheme.closes_at, locale)],
    [ts("verified"), formatDate(scheme.last_verified_at, locale)],
  ] : [];
  const lists: [string, string[] | undefined][] = scheme ? [
    [ts("whoCanApply"), scheme.who_can_apply],
    [ts("benefitsFunding"), scheme.benefits],
    [ts("howToApply"), scheme.how_to_apply],
    [ts("documents"), scheme.documents?.map(doc => doc.note ? `${doc.name} — ${doc.note}` : doc.name)],
  ] : [];

  return (
    <div className="dashboard-content mx-auto max-w-4xl p-4 sm:p-5 md:p-8">
      <Link href="/dashboard/applications" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-600"><ArrowLeft size={16} />{t("backToList")}</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <h1 className="min-w-0 text-2xl font-extrabold tracking-tight sm:text-3xl">{app.scheme_name}</h1>
        {app.official_url && <a href={app.official_url} target="_blank" rel="noopener noreferrer" className="dashboard-primary-button inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">{t("openPortal")} <ArrowUpRight size={15} /></a>}
      </div>

      <section className="mt-6" aria-label={t("title")}>
        <StatusStepper applicationId={app.id} currentStatus={app.status} />
      </section>

      {scheme && (
        <section className="dashboard-panel mt-6 rounded-2xl border p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-lg font-bold">{ts("keyFacts")}</h2>
            <Link href={"/schemes/" + scheme.slug} className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-600">{t("viewDetails")} <ArrowUpRight size={14} className="ml-1" /></Link>
          </div>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {facts.filter(([, value]) => value).map(([label, value]) => (
              <div key={label} className="dashboard-result-row rounded-xl border p-3">
                <dt className="dashboard-muted text-[11px] font-semibold uppercase tracking-wide">{label}</dt>
                <dd className="dashboard-ink mt-1 break-words text-sm font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {(scheme.summary || scheme.description) && <p className="dashboard-muted mt-4 text-sm leading-6">{scheme.summary || scheme.description}</p>}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {lists.filter(([, items]) => items && items.length > 0).map(([title, items]) => (
              <div key={title}>
                <h3 className="dashboard-ink text-sm font-bold">{title}</h3>
                <ul className="dashboard-muted mt-2 list-disc space-y-1 pl-5 text-sm leading-6">
                  {items!.map(item => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="dashboard-muted mt-4 text-xs">{ts("verifyNote")}</p>
        </section>
      )}

      <section className="dashboard-panel mt-6 rounded-2xl border p-5">
        <h2 className="text-lg font-bold">{t("taskChecklist")}</h2>
        <div className="mt-4"><TaskChecklist tasks={app.tasks} /></div>
      </section>

      <section className="dashboard-panel mt-6 rounded-2xl border p-5">
        <h2 className="text-lg font-bold">{t("notes")}</h2>
        <div className="mt-4"><NotesEditor applicationId={app.id} initialNotes={app.notes} /></div>
      </section>
    </div>
  );
}
