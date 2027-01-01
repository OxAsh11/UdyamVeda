"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { updateStatus } from "@/app/(v2)/v2/[locale]/dashboard/applications/actions";
import type { ApplicationStatus } from "@/v2/lib/types";

const STEPS: { value: ApplicationStatus; selected: string }[] = [
  { value: "started", selected: "border-blue-500 bg-blue-50 text-blue-800" },
  { value: "submitted", selected: "border-amber-500 bg-amber-50 text-amber-800" },
  { value: "approved", selected: "border-emerald-500 bg-emerald-50 text-emerald-800" },
  { value: "rejected", selected: "border-red-500 bg-red-50 text-red-800" },
];

export function StatusStepper({ applicationId, currentStatus }: { applicationId: string; currentStatus: string }) {
  const t = useTranslations("applications");
  const [status, setStatus] = useState(currentStatus);
  const [flash, setFlash] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(false), 1200);
    return () => window.clearTimeout(timer);
  }, [flash]);

  function choose(next: string) {
    if (next === status || pending) return;
    const previous = status;
    setStatus(next);
    startTransition(async () => {
      const ok = await updateStatus(applicationId, next);
      if (ok) setFlash(true);
      else setStatus(previous);
    });
  }

  return (
    <div role="radiogroup" aria-label={t("title")} className={`grid grid-cols-2 gap-2 rounded-2xl transition-shadow sm:grid-cols-4 ${flash ? "ring-2 ring-emerald-400" : ""}`}>
      {STEPS.map(step => {
        const active = status === step.value;
        return (
          <button
            key={step.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={pending}
            onClick={() => choose(step.value)}
            className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold transition ${active ? step.selected : "dashboard-result-row dashboard-muted hover:border-indigo-300"}`}
          >
            {t("status" + step.value.charAt(0).toUpperCase() + step.value.slice(1))}
          </button>
        );
      })}
    </div>
  );
}
