import type { Metadata } from "next";
import { redirect } from "@/v2/nav/server";
import { Link } from "@/v2/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight, ClipboardList } from "lucide-react";
import { getApplications } from "@/v2/lib/applications";
import { createClient } from "@/v2/lib/supabase/server";
import type { ApplicationStatus } from "@/v2/lib/types";

export const metadata: Metadata = { title: "Applications" };

function statusClass(status: ApplicationStatus) {
  if (status === "started") return "bg-blue-100 text-blue-700";
  if (status === "submitted") return "bg-amber-100 text-amber-700";
  if (status === "approved") return "bg-emerald-100 text-emerald-700";
  return "bg-red-100 text-red-700";
}

function relative(updatedAt: string, locale: string) {
  const days = Math.round((new Date(updatedAt).getTime() - Date.now()) / 86400000);
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day");
}

export default async function ApplicationsPage() {
  const t = await getTranslations("applications");
  const locale = await getLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);
  const applications = await getApplications(user.id);

  return (
    <div className="dashboard-content mx-auto max-w-5xl p-4 sm:p-5 md:p-8">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t("title")}</h1>
      {applications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed p-8 text-center" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <ClipboardList size={28} className="mx-auto" style={{ color: "var(--muted)" }} />
          <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>{t("empty")}</p>
          <Link href="/dashboard/schemes" className="dashboard-primary-button mt-4 inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold">{t("emptyAction")}</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          {applications.map(app => (
            <article key={app.id} className="dashboard-panel rounded-2xl border p-4 transition hover:-translate-y-0.5 sm:p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Link href={"/dashboard/applications/" + app.id} className="block">
                    <h2 className="break-words text-base font-bold">{app.scheme_name}</h2>
                    <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{t("updatedAgo", { time: relative(app.updated_at, locale) })}</p>
                  </Link>
                </div>
                <span className={"rounded-full px-3 py-1 text-xs font-semibold " + statusClass(app.status)}>{t("status" + app.status.charAt(0).toUpperCase() + app.status.slice(1))}</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-indigo-600">
                <Link href={"/dashboard/applications/" + app.id} className="inline-flex min-h-11 items-center">{t("viewDetails")} <ArrowRight size={14} className="ml-1" /></Link>
                {app.official_url && <a href={app.official_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">{t("openPortal")} <ArrowUpRight size={14} className="ml-1" /></a>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
