"use client";

import { useState, useTransition } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/v2/i18n/navigation";
import { toggleCompliance } from "@/app/(v2)/v2/[locale]/dashboard/compliance/actions";
import type { RegistrationGuide } from "@/v2/lib/constants";

type Props = {
  itemId: string;
  businessId: string;
  initialChecked: boolean;
  label: string;
  guide?: RegistrationGuide;
};

export function ComplianceItem({ itemId, businessId, initialChecked, label, guide }: Props) {
  const [checked, setChecked] = useState(initialChecked);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const t = useTranslations("guides");
  const inputId = `compliance-${itemId}`;

  function onChange(next: boolean) {
    setChecked(next);
    startTransition(async () => {
      try {
        await toggleCompliance(businessId, itemId, next);
        router.refresh();
      } catch {
        setChecked(!next);
      }
    });
  }

  return (
    <div
      className="rounded-xl border transition"
      style={{
        borderColor: "var(--line)",
        background: checked ? "rgba(16,185,129,0.06)" : "var(--surface)",
        opacity: pending ? 0.7 : 1,
      }}
    >
      <label htmlFor={inputId} className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          disabled={pending}
          onChange={(e) => onChange(e.target.checked)}
          className="h-5 w-5 shrink-0 rounded accent-indigo-600"
          style={{ minWidth: 20, minHeight: 20 }}
        />
        <span className="flex-1 text-sm font-medium" style={{ color: "var(--ink)" }}>{label}</span>
      </label>
      {guide && (
        <div className="border-t px-3 py-2" style={{ borderColor: "var(--line)" }}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium dashboard-accent-text"
            aria-expanded={open}
            aria-controls={`${inputId}-guide`}
          >
            {t("toggle")}
            {open ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {open && (
            <div id={`${inputId}-guide`} className="pb-2 pt-1">
              <ol className="list-decimal space-y-2 pl-5 text-sm" style={{ color: "var(--muted)" }}>
                {guide.steps.map((step) => (
                  <li key={step}>{t(step)}</li>
                ))}
              </ol>
              <a
                href={guide.portal_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold dashboard-accent-text transition dashboard-hover-tint"
                style={{ borderColor: "var(--line)" }}
              >
                {t(guide.portal_label)}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
