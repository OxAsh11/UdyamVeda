import type { MatchResult } from "@/v2/lib/matching.mjs";

type Props = {
  status?: MatchResult["status"] | "match" | "partial" | "no_data";
  matched?: string[];
  boosts?: string[];
  t: (key: string, values?: Record<string, string>) => string;
};

const pill = "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold";

export function MatchBadge({ status, matched = [], boosts = [], t }: Props) {
  const founderValue = boosts.find((b) => b.startsWith("founder_type:"))?.split(":")[1];
  const strong = status === "match" && matched.length > 0;
  if (!strong && !founderValue) return null;
  return (
    <>
      {strong && <span className={pill} style={{ borderColor: "var(--brand)", background: "var(--brand2)", color: "var(--brand)" }}>{t("matchStrong")}</span>}
      {founderValue && <span className={pill} style={{ borderColor: "var(--line)", color: "var(--ink)" }}>{t("suits", { group: t(`suitsFounderType.${founderValue}`) })}</span>}
    </>
  );
}
