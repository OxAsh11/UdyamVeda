"use client";

import { useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { recommendEntity, type EntityRecommendation } from "@/v2/lib/constants";

type TeamSize = "solo" | "small" | "large";
type Capital = "low" | "medium" | "high";
type Liability = "full" | "limited";

// Closest `CAPITAL_VALUES` / `EMPLOYEE_VALUES` bucket for each wizard answer (low and small/large are approximate).
const CAPITAL_MAP: Record<Capital, string> = { low: "1L-10L", medium: "10L-50L", high: "50L-5Cr" };
const EMPLOYEE_MAP: Record<TeamSize, string> = { solo: "0", small: "1-5", large: "6-20" };

type Props = {
  onSelect: (value: EntityRecommendation, answers: { initial_capital: string; employee_count: string }) => void;
};

export function EntityRecommender({ onSelect }: Props) {
  const t = useTranslations("recommender");
  const to = useTranslations("options.entityType");
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [teamSize, setTeamSize] = useState<TeamSize | null>(null);
  const [capital, setCapital] = useState<Capital | null>(null);
  const [result, setResult] = useState<EntityRecommendation | null>(null);

  function reset() {
    setStep(1);
    setTeamSize(null);
    setCapital(null);
    setResult(null);
  }

  function apply() {
    if (!result) return;
    onSelect(result, { initial_capital: CAPITAL_MAP[capital ?? "low"], employee_count: EMPLOYEE_MAP[teamSize ?? "solo"] });
    setOpen(false);
  }

  function close() {
    setOpen(false);
  }

  function chooseTeam(value: TeamSize) {
    setTeamSize(value);
    setStep(2);
  }

  function chooseCapital(value: Capital) {
    setCapital(value);
    setStep(3);
  }

  function chooseLiability(value: Liability) {
    const rec = recommendEntity(teamSize ?? "solo", capital ?? "low", value);
    setResult(rec);
    setStep(4);
  }

  const whyKey: Record<EntityRecommendation, string> = {
    sole: "whySole",
    partnership: "whyPartnership",
    llp: "whyLlp",
    pvt_ltd: "whyPvtLtd",
  };

  const nameKey: Record<EntityRecommendation, string> = {
    sole: "sole",
    partnership: "partnership",
    llp: "llp",
    pvt_ltd: "pvtLtd",
  };

  return (
    <div className={open ? "w-full" : ""}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium dashboard-accent-text transition dashboard-hover-tint"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          <Lightbulb size={16} aria-hidden="true" />
          {t("toggle")}
        </button>
      ) : (
        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--ink)" }}>
              <Lightbulb size={16} className="text-indigo-600" aria-hidden="true" />
              {t("toggle").replace(" ->", "")}
            </div>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg dashboard-muted dashboard-hover-tint"
              aria-label={t("close")}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {step === 1 && (
            <div className="mt-4">
              <p className="text-sm font-medium" style={{ color: "var(--ink)" }}>{t("stepTeam")}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {([
                  ["solo", "optSolo"],
                  ["small", "optSmall"],
                  ["large", "optLarge"],
                ] as const).map(([value, key]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => chooseTeam(value)}
                    className="min-h-11 rounded-xl border px-3 py-2 text-left text-sm font-medium transition dashboard-hover-tint"
                    style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-4">
              <p className="text-sm font-medium" style={{ color: "var(--ink)" }}>{t("stepCapital")}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {([
                  ["low", "optLow"],
                  ["medium", "optMedium"],
                  ["high", "optHigh"],
                ] as const).map(([value, key]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => chooseCapital(value)}
                    className="min-h-11 rounded-xl border px-3 py-2 text-left text-sm font-medium transition dashboard-hover-tint"
                    style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-4">
              <p className="text-sm font-medium" style={{ color: "var(--ink)" }}>{t("stepLiability")}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {([
                  ["limited", "optLimited"],
                  ["full", "optFull"],
                ] as const).map(([value, key]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => chooseLiability(value)}
                    className="min-h-11 rounded-xl border px-3 py-2 text-left text-sm font-medium transition dashboard-hover-tint"
                    style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && result && (
            <div className="mt-4 rounded-xl border dashboard-accent-chip p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] dashboard-accent-text">{t("result")}</p>
              <p className="mt-2 text-base font-bold" style={{ color: "var(--ink)" }}>{to(nameKey[result])}</p>
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{t(whyKey[result])}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={apply}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  {t("useThis")}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex min-h-11 items-center justify-center px-2 text-sm font-medium dashboard-accent-text underline-offset-4 hover:underline"
                >
                  {t("startOver")}
                </button>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
