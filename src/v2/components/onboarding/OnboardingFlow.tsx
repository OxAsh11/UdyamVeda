"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "@/v2/i18n/navigation";
import { useTranslations } from "next-intl";
import { createClient } from "@/v2/lib/supabase/client";
import { saveBusinessAnswers, markOnboardingDone, type OnboardingAnswers } from "@/v2/lib/onboarding";
import type { Business, Question } from "@/v2/lib/types";

type Props = {
  questions: Question[];
  initialBusiness: Business | null;
  userId: string;
  locale: string;
};

const SECTION_ORDER = ["business", "founder", "finances", "goals"] as const;
type SectionKey = (typeof SECTION_ORDER)[number];

function answersFromBusiness(b: Business | null): Record<string, string | string[]> {
  const a: Record<string, string | string[]> = {};
  if (!b) return a;
  const rec = b as unknown as Record<string, unknown>;
  for (const k of ["sector", "stage", "state", "founder_type", "employee_count", "initial_capital", "has_gst", "has_udyam"]) {
    const v = rec[k];
    if (typeof v === "string" && v) a[k] = v;
  }
  if (typeof b.intent === "string" && b.intent) {
    try {
      const parsed = JSON.parse(b.intent);
      if (Array.isArray(parsed)) a.looking_for = parsed.filter((x): x is string => typeof x === "string");
      else a.looking_for = [b.intent];
    } catch {
      a.looking_for = b.intent.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return a;
}

export function OnboardingFlow({ questions, initialBusiness, userId }: Props) {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const sections = useMemo(
    () => SECTION_ORDER.filter((s) => questions.some((q) => q.section === s)),
    [questions]
  );
  const [sectionIndex, setSectionIndex] = useState(0);
  const currentSection = (sections[sectionIndex] ?? sections[0]) as SectionKey | undefined;
  const sectionQuestions = questions.filter((q) => q.section === currentSection);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>(() => answersFromBusiness(initialBusiness));

  const totalRequired = questions.filter((q) => q.is_required).length;
  const answeredRequired = questions.filter((q) => {
    if (!q.is_required) return false;
    const v = answers[q.key];
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  }).length;
  const progress = totalRequired === 0 ? 100 : Math.round((answeredRequired / totalRequired) * 100);

  function toggleMulti(key: string, value: string) {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[key]) ? (prev[key] as string[]) : [];
      return { ...prev, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] };
    });
  }

  function sectionComplete(section: SectionKey) {
    return questions
      .filter((q) => q.section === section && q.is_required)
      .every((q) => {
        const v = answers[q.key];
        return Array.isArray(v) ? v.length > 0 : Boolean(v);
      });
  }

  function buildPayload(keys: string[], source: Record<string, string | string[]>): OnboardingAnswers {
    const payload: OnboardingAnswers = {};
    for (const q of questions.filter((x) => keys.includes(x.key))) {
      const v = source[q.key];
      if (v === undefined) continue;
      if (q.key === "looking_for") payload.intent = Array.isArray(v) ? JSON.stringify(v) : v;
      else (payload as Record<string, unknown>)[q.key] = v;
    }
    return payload;
  }

  async function persistSection(section: SectionKey, source: Record<string, string | string[]>) {
    const keys = questions.filter((q) => q.section === section).map((q) => q.key);
    const payload = buildPayload(keys, source);
    if (Object.keys(payload).length > 0) await saveBusinessAnswers(supabase, userId, payload);
  }

  async function goNext(source: Record<string, string | string[]> = answers) {
    if (!currentSection) return;
    setError(null);
    startTransition(async () => {
      try {
        await persistSection(currentSection, source);
        if (sectionIndex < sections.length - 1) setSectionIndex((i) => Math.min(i + 1, sections.length - 1));
        else window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (e) {
        setError(e instanceof Error ? e.message : t("saveError"));
      }
    });
  }

  async function finish() {
    if (!currentSection) return;
    setError(null);
    startTransition(async () => {
      try {
        await persistSection(currentSection, answers);
        const payload = buildPayload(questions.map((q) => q.key), answers);
        if (Object.keys(payload).length > 0) await saveBusinessAnswers(supabase, userId, payload);
        await markOnboardingDone(supabase, userId);
        router.replace("/dashboard");
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : t("saveError"));
      }
    });
  }

  if (!currentSection) {
    return <div className="dashboard-panel py-10 text-center text-sm dashboard-muted">{t("noQuestions")}</div>;
  }

  const allRequiredDone = sections.every((s) => sectionComplete(s));
  const isLast = sectionIndex === sections.length - 1;
  const canContinue = sectionComplete(currentSection);

  return (
    <div className="dashboard-panel mx-auto w-full max-w-2xl rounded-2xl border p-5 sm:p-7">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="dashboard-eyebrow text-xs">
            {t("step", { current: sectionIndex + 1, total: sections.length })}
          </p>
          <p className="text-xs font-semibold dashboard-muted">{progress}%</p>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--line)" }} aria-hidden="true">
          <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: "var(--accent)" }} />
        </div>
      </div>

      <header className="mb-6">
        <p className="dashboard-eyebrow text-xs font-bold uppercase tracking-[0.16em]">
          {t(`sections.${currentSection}`)}
        </p>
        <h1 className="dashboard-ink mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {t(`titles.${currentSection}`)}
        </h1>
        <p className="dashboard-muted mt-2 text-sm leading-6">
          {t(`subtitles.${currentSection}`)}
        </p>
      </header>

      {error && (
        <div role="alert" className="auth-alert" data-tone="error">
          {error}
        </div>
      )}

      <div className="space-y-8">
        {sectionQuestions.map((q) => {
          const value = answers[q.key];
          const selectedMulti = Array.isArray(value) ? value : [];
          return (
            <fieldset key={q.key} className="min-w-0">
              <legend className="mb-3 block text-sm font-semibold" style={{ color: "var(--ink)" }}>
                {q.question}
                {!q.is_required && <span className="ml-2 font-normal" style={{ color: "var(--muted)" }}>({t("optional")})</span>}
              </legend>
              <div className="flex flex-wrap gap-2">
                {(q.options ?? []).map((opt) => {
                  const selected = q.input_type === "multi_select" ? selectedMulti.includes(opt.value) : value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        if (q.input_type === "multi_select") {
                          toggleMulti(q.key, opt.value);
                        } else {
                          const nextAnswers = { ...answers, [q.key]: opt.value };
                          setAnswers(nextAnswers);
                          // auto-advance when this single-select completes a required section
                          const willComplete = questions
                            .filter((x) => x.section === currentSection && x.is_required)
                            .every((x) => {
                              const v = nextAnswers[x.key];
                              return Array.isArray(v) ? v.length > 0 : Boolean(v);
                            });
                          if (willComplete && !isLast) {
                            window.setTimeout(() => { void goNext(nextAnswers); }, 220);
                          }
                        }
                      }}
                      className="min-h-[44px] rounded-lg border px-4 py-2 text-left text-sm font-medium transition-colors"
                      style={{
                        borderColor: selected ? "var(--accent)" : "var(--line)",
                        background: selected ? "var(--accent)" : "var(--surface)",
                        color: selected ? "var(--surface)" : "var(--ink)",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: "var(--line)" }}>
        {sectionIndex > 0 && (
          <button
            type="button"
            onClick={() => setSectionIndex((i) => Math.max(0, i - 1))}
            className="dashboard-secondary-button min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold"
            disabled={isPending}
          >
            {t("back")}
          </button>
        )}
        {!isLast && !canContinue && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => void goNext()}
            className="dashboard-secondary-button min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold"
          >
            {t("skip")}
          </button>
        )}
        {!isLast ? (
          <button
            type="button"
            disabled={isPending || !canContinue}
            onClick={() => void goNext()}
            className="dashboard-primary-button ml-auto min-h-11 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {isPending ? t("saving") : t("continue")}
          </button>
        ) : (
          <button
            type="button"
            disabled={isPending || !allRequiredDone}
            onClick={() => void finish()}
            className="dashboard-primary-button ml-auto min-h-11 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {isPending ? t("saving") : t("finish")}
          </button>
        )}
      </div>
    </div>
  );
}
