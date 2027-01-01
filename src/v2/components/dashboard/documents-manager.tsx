"use client";

import { useActionState, useRef, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink, Trash2 } from "lucide-react";
import { addDocument, deleteDocument, type AddDocumentState } from "@/app/(v2)/v2/[locale]/dashboard/documents/actions";
import { DOCUMENT_CATEGORIES } from "@/v2/lib/documents.mjs";
import { COMPLIANCE_ITEMS } from "@/v2/lib/constants";

export type DocumentRow = { id: string; title: string; url: string; category: string; note: string | null; created_at: string; compliance_item: string | null };

const field = "min-h-11 w-full rounded-xl border px-3 py-2 text-sm";
const fieldStyle = { borderColor: "var(--line)", background: "var(--surface)", color: "var(--text)" };

function hostLabel(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export function DocumentsManager({ items }: { items: DocumentRow[] }) {
  const t = useTranslations("documents");
  const tc = useTranslations("compliance");
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startDelete] = useTransition();
  const [state, action, saving] = useActionState(async (prev: AddDocumentState, data: FormData) => {
    const next = await addDocument(prev, data);
    if (next.ok) formRef.current?.reset();
    return next;
  }, {});

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <form ref={formRef} action={action} className="dashboard-panel h-fit space-y-4 rounded-2xl border p-5">
        <h2 className="text-lg font-bold">{t("addTitle")}</h2>
        {state.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">{t(`error.${state.error}`)}</div>}
        {state.ok && <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">{t("added")}</div>}
        <label className="flex flex-col gap-1.5 text-sm font-medium">{t("fieldTitle")}
          <input name="title" required maxLength={120} className={field} style={fieldStyle} placeholder={t("titlePlaceholder")} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">{t("fieldUrl")}
          <input name="url" type="url" inputMode="url" required maxLength={2000} className={field} style={fieldStyle} placeholder="https://" />
          <span className="text-xs font-normal" style={{ color: "var(--muted)" }}>{t("urlHelp")}</span>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">{t("fieldCategory")}
          <select name="category" defaultValue="other" className={field} style={fieldStyle}>
            {DOCUMENT_CATEGORIES.map(c => <option key={c} value={c}>{t(`category.${c}`)}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">{t("fieldItem")}
          <select name="compliance_item" defaultValue="" className={field} style={fieldStyle}>
            <option value="">{t("itemNone")}</option>
            {COMPLIANCE_ITEMS.map(i => <option key={i.id} value={i.id}>{tc(`item.${i.id}`)}</option>)}
          </select>
          <span className="text-xs font-normal" style={{ color: "var(--muted)" }}>{t("itemHelp")}</span>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">{t("fieldNote")}
          <textarea name="note" maxLength={500} rows={2} className={field} style={fieldStyle} />
        </label>
        <button type="submit" disabled={saving} className="dashboard-primary-button inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-sm disabled:opacity-60">{saving ? t("saving") : t("add")}</button>
      </form>

      <section aria-label={t("listLabel")}>
        {items.length === 0 ? (
          <div className="dashboard-panel rounded-2xl border border-dashed p-10 text-center text-sm" style={{ color: "var(--muted)" }}>{t("empty")}</div>
        ) : (
          <ul className="space-y-3">
            {items.map(doc => (
              <li key={doc.id} className="dashboard-panel flex flex-wrap items-start justify-between gap-3 rounded-2xl border p-4">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{doc.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
                    <span className="rounded-full border px-2 py-0.5" style={{ borderColor: "var(--line)" }}>{t(`category.${doc.category}`)}</span>
                    {doc.compliance_item && <span className="rounded-full border px-2 py-0.5" style={{ borderColor: "var(--line)" }}>{tc(`item.${doc.compliance_item}`)}</span>}
                    <span className="break-all">{hostLabel(doc.url)}</span>
                  </p>
                  {doc.note && <p className="mt-2 break-words text-sm" style={{ color: "var(--muted)" }}>{doc.note}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <a href={doc.url} target="_blank" rel="noopener noreferrer nofollow" className="dashboard-secondary-button inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm"><ExternalLink size={16} aria-hidden />{t("open")}</a>
                  <button type="button" disabled={pending} onClick={() => { if (window.confirm(t("confirmDelete"))) startDelete(async () => { await deleteDocument(doc.id); }); }} aria-label={t("delete")} title={t("delete")} className="dashboard-secondary-button inline-flex h-11 w-11 items-center justify-center rounded-xl"><Trash2 size={16} aria-hidden /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
