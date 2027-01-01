"use client";

import { useTranslations } from "next-intl";

// Shown instantly while a server-rendered route loads, so a menu click gives feedback straight away.
export default function Loading() {
  const t = useTranslations("explorer");
  const block = "motion-safe:animate-pulse rounded-2xl border";
  const style = { borderColor: "var(--line)", background: "var(--surface)" };
  return (
    <div data-loading className="mx-auto max-w-6xl px-4 py-8" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("loading")}</span>
      <div className="h-4 w-28 rounded motion-safe:animate-pulse" style={{ background: "var(--line)" }} />
      <div className="mt-3 h-9 w-3/4 max-w-xl rounded motion-safe:animate-pulse" style={{ background: "var(--line)" }} />
      <div className="mt-3 h-4 w-full max-w-2xl rounded motion-safe:animate-pulse" style={{ background: "var(--line)" }} />
      <div className={`mt-6 h-12 ${block}`} style={style} />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`h-36 ${block}`} style={style} />
        ))}
      </div>
    </div>
  );
}
