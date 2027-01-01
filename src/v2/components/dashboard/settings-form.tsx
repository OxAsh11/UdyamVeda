"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/v2/i18n/navigation";
import { deleteBusinessAction } from "@/app/(v2)/v2/[locale]/dashboard/business-switcher-action";
import { saveSettings, type SaveSettingsState } from "@/app/(v2)/v2/[locale]/dashboard/settings/actions";
import { optionKey, CAPITAL_VALUES, EMPLOYEE_VALUES, ENTITY_TYPE_VALUES, FOUNDER_TYPE_VALUES, SECTOR_VALUES, STAGE_VALUES, STATE_VALUES } from "@/v2/lib/constants";
import type { Business, Profile } from "@/v2/lib/types";
import { EntityRecommender } from "@/v2/components/dashboard/entity-recommender";

type Props = { profile: Profile; business: Business | null; email: string; businessCount: number };

export function SettingsForm({ profile, business, email, businessCount }: Props) {
  const t = useTranslations("settings");
  const to = useTranslations("options");
  const tb = useTranslations("businesses");
  const router = useRouter();
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState(false);
  const [state, action, pending] = useActionState<SaveSettingsState, FormData>(saveSettings, {});
  const [entityType, setEntityType] = useState<string>(business?.entity_type ?? "");
  const [founderType, setFounderType] = useState<string>(business?.founder_type ?? "");
  const [capital, setCapital] = useState<string>(business?.initial_capital ?? "");
  const [employees, setEmployees] = useState<string>(business?.employee_count ?? "");

  const select = (name: keyof Business, label: string, group: string, values: readonly string[], placeholder: string, controlled?: string, onChange?: (v: string) => void) => {
    const current = business?.[name];
    return (
      <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
        {label}
        <select name={String(name)} {...(onChange ? { value: controlled, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value) } : { defaultValue: typeof current === "string" ? current : "" })} className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}>
          <option value="">{placeholder}</option>
          {values.map(value => <option key={value} value={value}>{to.raw(`${group}.${optionKey(value)}` as never) as string}</option>)}
        </select>
      </label>
    );
  };

  const optionLabel = (group: string, value: string) => to.raw(`${group}.${optionKey(value)}` as never) as string;

  return (
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="mx-auto max-w-3xl space-y-6">
      <input type="hidden" name="business_id" value={business?.id ?? ""} />
      {state.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">{t("saveError")}</div>}
      {state.success && <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">{t("saveSuccess")}</div>}

      <section className="dashboard-panel rounded-2xl border p-5 md:p-6">
        <h2 className="text-lg font-bold">{t("sectionPersonal")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
            {t("fieldFullName")}
            <input name="full_name" type="text" required maxLength={120} defaultValue={profile.full_name ?? ""} className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }} />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
            {t("fieldEmail")}
            <input type="email" value={email} disabled readOnly className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm opacity-70" style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }} />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium sm:col-span-2">
            {t("fieldBusinessName")}
            <input name="business_name" type="text" defaultValue={business?.business_name ?? ""} className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }} />
          </label>
        </div>
      </section>

      <section className="dashboard-panel rounded-2xl border p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t("sectionBusiness")}</h2>
          <EntityRecommender onSelect={(value, a) => { setEntityType(value); setCapital(a.initial_capital); setEmployees(a.employee_count); }} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {select("sector", t("fieldSector"), "sector", SECTOR_VALUES, t("selectPlaceholder"))}
          {select("stage", t("fieldStage"), "stage", STAGE_VALUES, t("selectPlaceholder"))}
          {select("state", t("fieldState"), "state", STATE_VALUES, t("selectPlaceholder"))}
          <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
            {t("fieldDistrict")}
            <input name="district" type="text" defaultValue={business?.district ?? ""} className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }} />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
            {t("fieldEntityType")}
            <select
              name="entity_type"
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm"
              style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
            >
              <option value="">{t("selectPlaceholder")}</option>
              {ENTITY_TYPE_VALUES.map(value => <option key={value} value={value}>{optionLabel("entityType", value)}</option>)}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
            {t("fieldFounderType")}
            <select
              name="founder_type"
              value={founderType}
              onChange={(e) => setFounderType(e.target.value)}
              className="min-h-11 w-full rounded-xl border px-3 py-2 text-sm"
              style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
            >
              <option value="">{t("selectPlaceholder")}</option>
              {FOUNDER_TYPE_VALUES.map(value => <option key={value} value={value}>{optionLabel("founderType", value)}</option>)}
            </select>
            <span className="text-xs font-normal" style={{ color: "var(--muted)" }}>{t("fieldFounderTypeHelp")}</span>
          </label>
          {select("initial_capital", t("fieldCapital"), "capital", CAPITAL_VALUES, t("selectPlaceholder"), capital, setCapital)}
          {select("employee_count", t("fieldEmployees"), "employees", EMPLOYEE_VALUES, t("selectPlaceholder"), employees, setEmployees)}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
      <button type="submit" disabled={pending} className="dashboard-primary-button inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold sm:w-auto">{t("saveButton")}</button>
      {business?.id && (
        <button
          type="button"
          disabled={businessCount <= 1 || deleting}
          title={businessCount <= 1 ? tb("deleteLast") : undefined}
          onClick={() => { if (confirm(tb("deleteConfirm"))) startDelete(async () => { const r = await deleteBusinessAction(business.id); if (r.error) setDeleteError(true); else router.refresh(); }); }}
          className="dashboard-secondary-button inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-red-700 disabled:opacity-50"
        >{tb("deleteButton")}</button>
      )}
      </div>
      {business?.id && businessCount <= 1 && <p className="text-xs" style={{ color: "var(--muted)" }}>{tb("deleteLast")}</p>}
      {deleteError && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">{tb("deleteError")}</div>}
    </form>
  );
}
