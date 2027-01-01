import type { Metadata } from "next";
import { redirect } from "@/v2/nav/server";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/v2/lib/supabase/server";
import { getActiveBusiness } from "@/v2/lib/businesses";
import { COMPLIANCE_ITEMS, REGISTRATION_GUIDES } from "@/v2/lib/constants";
import { ComplianceItem } from "@/v2/components/dashboard/compliance-item";

export const metadata: Metadata = { title: "Legal Setup Checklist" };

const CATEGORIES = ["tax", "msme", "banking", "legal", "digital", "labour"] as const;

export default async function CompliancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("compliance");
  const currentLocale = await getLocale();
  void currentLocale;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const business = await getActiveBusiness(user.id);
  if (!business) redirect(`/${locale}/dashboard`);

  const done = business.compliance_done ?? [];
  const total = COMPLIANCE_ITEMS.length;
  const completed = COMPLIANCE_ITEMS.filter((item) => done.includes(item.id)).length;
  const score = Math.round((completed / total) * 100);
  const barColor = score < 40 ? "bg-red-500" : score < 70 ? "bg-amber-500" : "bg-emerald-500";
  const scoreText = score < 40 ? t("scoreLow") : score < 70 ? t("scoreMid") : t("scoreHigh");

  return (
    <div className="dashboard-content mx-auto max-w-4xl p-4 sm:p-5 md:p-8">
      <header className="mb-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full dashboard-accent-chip px-3 py-1.5 text-xs font-semibold">
          <ShieldCheck size={14} />
          {t("widgetTitle")}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ color: "var(--ink)" }}>{t("title")}</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{t("subtitle")}</p>
      </header>

      <section className="dashboard-panel mb-6 rounded-2xl border p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>{t("widgetTitle")}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold" style={{ color: "var(--ink)" }}>{score}%</span>
              <span className="text-sm" style={{ color: "var(--muted)" }}>{t("scoreLabel", { completed, total })}</span>
            </div>
          </div>
          <p className="max-w-md text-sm font-medium" style={{ color: "var(--muted)" }}>{scoreText}</p>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full dashboard-track" aria-hidden="true">
          <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${score}%` }} />
        </div>
        <div className="sr-only" role="status" aria-live="polite">{t("scoreLabel", { completed, total })}</div>
      </section>

      <div className="space-y-6">
        {CATEGORIES.map((category) => {
          const items = COMPLIANCE_ITEMS.filter((item) => item.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} className="dashboard-panel rounded-2xl border p-4 sm:p-5">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
                {t(`cat.${category}`)}
              </h2>
              <div className="space-y-2">
                {items.map((item) => (
                  <ComplianceItem
                    key={item.id}
                    itemId={item.id}
                    businessId={business.id}
                    initialChecked={done.includes(item.id)}
                    label={t(`item.${item.id}`)}
                    guide={REGISTRATION_GUIDES[item.id]}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
