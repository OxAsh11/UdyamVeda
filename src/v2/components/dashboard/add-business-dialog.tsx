"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/v2/i18n/navigation";
import { createBusinessAction, type BusinessActionState } from "@/app/(v2)/v2/[locale]/dashboard/business-switcher-action";
import { optionKey, SECTOR_VALUES, STATE_VALUES } from "@/v2/lib/constants";

const field = "min-h-11 w-full rounded-xl border px-3 py-2 text-sm";
const fieldStyle = { borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" };

export function AddBusinessDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("businesses");
  const ts = useTranslations("settings");
  const to = useTranslations("options");
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<BusinessActionState, FormData>(createBusinessAction, {});
  const wasPending = useRef(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (pending) { wasPending.current = true; return; }
    if (wasPending.current && !state.error) {
      wasPending.current = false;
      onClose();
      router.push("/dashboard/settings");
    }
  }, [pending, state, router, onClose]);

  const select = (name: string, label: string, group: string, values: readonly string[]) => (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <select name={name} defaultValue="" className={field} style={fieldStyle}>
        <option value="">{ts("selectPlaceholder")}</option>
        {values.map((v) => <option key={v} value={v}>{to.raw(`${group}.${optionKey(v)}` as never) as string}</option>)}
      </select>
    </label>
  );

  return (
    <>
      <dialog ref={dialog} onClose={onClose} className="dashboard-panel dashboard-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border p-5" style={{ color: "var(--ink)" }}>
        <form action={action} className="space-y-4">
          <h2 className="text-lg font-bold">{t("addTitle")}</h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>{t("addHint")}</p>
          {state.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">{t("createError")}</div>}
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {ts("fieldBusinessName")}
            <input name="business_name" type="text" required maxLength={120} autoFocus className={field} style={fieldStyle} />
          </label>
          {select("sector", ts("fieldSector"), "sector", SECTOR_VALUES)}
          {select("state", ts("fieldState"), "state", STATE_VALUES)}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="dashboard-secondary-button inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-medium">{t("cancel")}</button>
            <button type="submit" disabled={pending} className="dashboard-primary-button inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold">{t("create")}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
