"use client";

import { useState } from "react";
import { useRouter } from "@/v2/i18n/navigation";
import { useTranslations } from "next-intl";
import { optionKey, SECTOR_VALUES, STAGE_VALUES, STATE_VALUES } from "@/v2/lib/constants";

export function StartQuiz() {
  const router = useRouter();
  const t = useTranslations("start");
  const to = useTranslations("options");
  const [step, setStep] = useState(0);
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState("");
  const [stateValue, setStateValue] = useState("");

  const steps = [
    { title: t("stepSector"), value: sector, set: setSector, options: SECTOR_VALUES, group: "sector" },
    { title: t("stepStage"), value: stage, set: setStage, options: STAGE_VALUES, group: "stage" },
    { title: t("stepState"), value: stateValue, set: setStateValue, options: STATE_VALUES, group: "state" },
  ];
  const current = steps[step];

  function next() {
    if (step < 2) { setStep(step + 1); return; }
    router.push("/start/results?sector=" + encodeURIComponent(sector) + "&stage=" + encodeURIComponent(stage) + "&state=" + encodeURIComponent(stateValue));
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{t("subtitle")}</p>
      <p className="mt-6 text-sm font-semibold" style={{ color: "var(--brand)" }}>{t("stepOf", { current: step + 1, total: 3 })}</p>
      <div className="mt-2 flex gap-2" aria-hidden="true">
        {[0, 1, 2].map(index => <span key={index} className="h-1.5 flex-1 rounded-full" style={{ background: index <= step ? "var(--brand)" : "var(--line)" }} />)}
      </div>
      <h2 className="mt-6 text-xl font-semibold">{current.title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {current.options.map(value => (
          <label key={value} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm font-medium" style={{ borderColor: current.value === value ? "var(--brand)" : "var(--line)", background: current.value === value ? "var(--brand2)" : "var(--surface)" }}>
            <input type="radio" name="answer" value={value} checked={current.value === value} onChange={() => current.set(value)} className="h-5 w-5 shrink-0" />
            {to.raw(`${current.group}.${optionKey(value)}` as never) as string}
          </label>
        ))}
      </div>
      <div className="mt-6 flex gap-3">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-semibold" style={{ borderColor: "var(--line)" }}>{t("back")}</button>}
        <button type="button" onClick={next} disabled={!current.value} className="dashboard-primary-button inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-5 text-sm font-semibold disabled:opacity-40">{t("next")}</button>
      </div>
    </div>
  );
}
