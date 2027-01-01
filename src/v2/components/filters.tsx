"use client";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/v2/i18n/navigation";
import type { SchemeFilters } from "@/v2/lib/types";

type Opts = { categories: string[]; statuses: string[]; coverages: string[]; benefitTypes: string[]; authorities: { value: string; count: number }[]; topics: { value: string; count: number }[] };

export function Filters({ opts, total, defaults = {}, canSortByFit = false }: { opts: Opts; total: number; basePath?: string; defaults?: SchemeFilters; canSortByFit?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();

  const t = useTranslations("filters");
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const CHIP_OPTIONS: { key: string; label: string; value: string }[] = [
    { key: "deadline", label: t("chipClosing30"), value: "30" },
    { key: "status", label: t("chipOpen"), value: "open" },
    { key: "coverage", label: t("chipCentral"), value: "central" },
    { key: "coverage", label: t("chipState"), value: "state" },
    { key: "category", label: t("chipLoan"), value: "loan" },
    { key: "category", label: t("chipGrant"), value: "grant" },
    { key: "category", label: t("chipSubsidy"), value: "subsidy" },
    { key: "category", label: t("chipEducation"), value: "education" },
    { key: "category", label: t("chipAgriculture"), value: "agriculture" },
  ];

  const setParam = (key: string, value: string, debounce = false) => {
    const apply = () => {
      const next = new URLSearchParams(sp.toString());
      if (value) next.set(key, value); else next.delete(key);
      next.delete("page");
      const qs = next.toString();
      startTransition(() => router.replace((qs ? `${pathname}?${qs}` : pathname) as never, { scroll: false }));
    };
    if (debounce) { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(apply, 350); }
    else apply();
  };
  const toggle = (key: string, value: string) => setParam(key, sp.get(key) === value ? "" : value);
  const clearAll = () => startTransition(() => { setOpen(false); router.replace(pathname as never, { scroll: false }); });

  const q = sp.get("q") ?? defaults.q ?? "";
  const category = sp.get("category") ?? defaults.category ?? "";
  const status = sp.get("status") ?? defaults.status ?? "";
  const coverage = sp.get("coverage") ?? defaults.coverage ?? "";
  const benefit_type = sp.get("benefit_type") ?? defaults.benefit_type ?? "";
  const authority = sp.get("authority") ?? defaults.authority ?? "";
  const deadline = sp.get("deadline") ?? defaults.deadline ?? "";
  const sort = sp.get("sort") ?? defaults.sort ?? "";
  const topic = sp.get("topic") ?? defaults.topic ?? "";
  const categoryOptions = [...new Set([...opts.categories, category].filter(Boolean))];
  const statusOptions = [...new Set([...opts.statuses, status].filter(Boolean))];
  const coverageOptions = [...new Set([...opts.coverages, coverage].filter(Boolean))];
  const benefitTypeOptions = [...new Set([...opts.benefitTypes, benefit_type].filter(Boolean))];
  const topicOptions = (() => {
    const map = new Map(opts.topics.map((item) => [item.value, item.count]));
    if (topic && !map.has(topic)) map.set(topic, 0);
    return Array.from(map, ([value, count]) => ({ value, count }));
  })();
  const authorityOptions = (() => {
    const map = new Map(opts.authorities.map((a) => [a.value, a.count]));
    if (authority && !map.has(authority)) map.set(authority, 0);
    return Array.from(map, ([value, count]) => ({ value, count }));
  })();
  const authorityLabel = (a: { value: string; count: number }) => a.count > 0 ? `${a.value} (${a.count.toLocaleString("en-IN")})` : a.value;
  const topicLabel = (item: { value: string; count: number }) => item.count > 0 ? `${item.value} (${item.count.toLocaleString("en-IN")})` : item.value;
  const activeCount = [category, status, coverage, benefit_type, authority, deadline, sort, topic].filter(Boolean).length + (q ? 1 : 0);
  const chips = [
    q ? { k: "q", label: t("searchChip", { value: q }) } : null,
    deadline ? { k: "deadline", label: t("deadlineChip", { value: deadline === "30" ? t("chipClosing30") : t("deadlineDays", { count: deadline }) }) } : null,
    sort ? { k: "sort", label: t("sortChip", { value: sort === "closing" ? t("sortClosing") : sort === "best" ? t("sortBest") : sort }) } : null,
    topic ? { k: "topic", label: t("topicChip", { value: topic }) } : null,
    category ? { k: "category", label: t("categoryChip", { value: category }) } : null,
    status ? { k: "status", label: t("statusChip", { value: status }) } : null,
    coverage ? { k: "coverage", label: t("coverageChip", { value: coverage }) } : null,
    benefit_type ? { k: "benefit_type", label: t("benefitChip", { value: benefit_type }) } : null,
    authority ? { k: "authority", label: t("authorityChip", { value: authority }) } : null,
  ].filter(Boolean) as { k: string; label: string }[];

  const selectClass = "w-full rounded-lg border px-3 py-2.5 text-sm min-h-[44px]";
  const mobileSelectClass = "mt-1.5 w-full rounded-xl border px-3 py-3 text-base min-h-[48px]";
  const selectStyle = { borderColor: "var(--line)", background: "var(--surface)" };

  return (
    <div className="mt-6">
      <div className="sticky top-0 z-20 -mx-4 px-4 py-3 sm:static sm:mx-0 sm:px-0 sm:py-0 bg-[var(--bg)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--bg)]/80 border-b sm:border-0" style={{ borderColor: "var(--line)" }}>
        <div className="flex gap-2">
          <label className="flex-1 block">
            <span className="sr-only">{t("searchLabel")}</span>
            <input
              key={q}
              defaultValue={q}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-xl border px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 min-h-[48px]"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              onChange={(e) => setParam("q", e.target.value, true)}
            />
          </label>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="sm:hidden inline-flex items-center gap-2 rounded-xl border px-4 min-h-[48px] text-sm font-medium shrink-0"
            style={{ borderColor: "var(--line)", color: "var(--ink)", background: "var(--surface)" }}
            aria-label={t("openFilters")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="20" y2="12"/><line x1="10" y1="18" x2="20" y2="18"/><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="8" cy="18" r="1" fill="currentColor"/></svg>
            {t("filters")}{activeCount > 0 ? <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs" style={{ background: "var(--brand)", color: "var(--bg)" }}>{activeCount}</span> : null}
          </button>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CHIP_OPTIONS.map((c) => {
            const active = sp.get(c.key) === c.value;
            return (
              <button
                key={`${c.key}-${c.value}`}
                type="button"
                onClick={() => toggle(c.key, c.value)}
                className="shrink-0 inline-flex items-center min-h-11 px-3 rounded-full border text-sm font-medium transition-colors"
                style={active ? { background: "var(--brand)", color: "var(--bg)", borderColor: "var(--brand)" } : { background: "var(--surface)", color: "var(--ink)", borderColor: "var(--line)" }}
                aria-pressed={active}
              >
                {active && <span className="mr-1.5" aria-hidden="true">✓</span>}{c.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="hidden sm:grid mt-4 gap-3 rounded-2xl border p-4 md:grid-cols-3 xl:grid-cols-4 min-w-0" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <select value={sort} onChange={(e) => setParam("sort", e.target.value)} className={selectClass} style={selectStyle} aria-label={t("sort")}>
          <option value="">{t("sortDefault")}</option>
          <option value="closing">{t("sortClosing")}</option>
          {canSortByFit && <option value="best">{t("sortBest")}</option>}
        </select>
        {topicOptions.length > 0 && (
          <select value={topic} onChange={(e) => setParam("topic", e.target.value)} className={selectClass} style={selectStyle} aria-label={t("topic")}>
            <option value="">{t("allTopics")}</option>{topicOptions.map(item => <option key={item.value} value={item.value}>{topicLabel(item)}</option>)}
          </select>
        )}
        <select value={category} onChange={(e) => setParam("category", e.target.value)} className={selectClass} style={selectStyle} aria-label={t("category")}>
          <option value="">{t("allCategories")}</option>{categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setParam("status", e.target.value)} className={selectClass} style={selectStyle} aria-label={t("status")}>
          <option value="">{t("anyStatus")}</option>{statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={coverage} onChange={(e) => setParam("coverage", e.target.value)} className={selectClass} style={selectStyle} aria-label={t("coverage")}>
          <option value="">{t("anyCoverage")}</option>{coverageOptions.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={benefit_type} onChange={(e) => setParam("benefit_type", e.target.value)} className={selectClass} style={selectStyle} aria-label={t("benefitType")}>
          <option value="">{t("allBenefitTypes")}</option>{benefitTypeOptions.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        <select value={authority} onChange={(e) => setParam("authority", e.target.value)} className={`${selectClass} min-w-0`} style={selectStyle} aria-label={t("authority")}>
          <option value="">{t("allAuthorities")}</option>{authorityOptions.map(a => <option key={a.value} value={a.value}>{authorityLabel(a)}</option>)}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm mr-1" style={{ color: "var(--muted)" }} aria-live="polite">{pending ? t("updating") : t("schemesCount", { count: total.toLocaleString("en-IN") })}</span>
        {chips.map((c) => (
          <button key={c.k} type="button" onClick={() => setParam(c.k, "")} className="inline-flex items-center gap-1 min-h-11 px-2.5 rounded-full text-xs font-medium border" style={{ borderColor: "var(--line)", color: "var(--ink)", background: "var(--surface)" }}>
            {c.label} <span aria-hidden="true">x</span>
          </button>
        ))}
        {activeCount > 0 && <button type="button" onClick={clearAll} className="text-sm underline min-h-[44px] px-1" style={{ color: "var(--muted)" }}>{t("clearAll")}</button>}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label={t("filters")}>
          <button className="absolute inset-0" aria-label={t("closeFilters")} onClick={() => setOpen(false)} style={{ background: "color-mix(in srgb, var(--ink) 35%, transparent)" }} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-auto rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl" style={{ background: "var(--surface)" }}>
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full" style={{ background: "var(--line)" }} />
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">{t("filters")}</h2>
              <button type="button" onClick={clearAll} className="text-sm underline min-h-[44px] px-1" style={{ color: "var(--muted)" }}>{t("clearAll")}</button>
            </div>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="text-sm font-medium">{t("sort")}</span>
                <select value={sort} onChange={(e) => setParam("sort", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("sortDefault")}</option><option value="closing">{t("sortClosing")}</option>{canSortByFit && <option value="best">{t("sortBest")}</option>}</select>
              </label>
              {topicOptions.length > 0 && (
                <label className="block"><span className="text-sm font-medium">{t("topic")}</span>
                  <select value={topic} onChange={(e) => setParam("topic", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("allTopics")}</option>{topicOptions.map(item => <option key={item.value} value={item.value}>{topicLabel(item)}</option>)}</select>
                </label>
              )}
              <label className="block"><span className="text-sm font-medium">{t("category")}</span>
                <select value={category} onChange={(e) => setParam("category", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("allCategories")}</option>{categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}</select>
              </label>
              <label className="block"><span className="text-sm font-medium">{t("status")}</span>
                <select value={status} onChange={(e) => setParam("status", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("anyStatus")}</option>{statusOptions.map(s => <option key={s} value={s}>{s}</option>)}</select>
              </label>
              <label className="block"><span className="text-sm font-medium">{t("coverage")}</span>
                <select value={coverage} onChange={(e) => setParam("coverage", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("anyCoverage")}</option>{coverageOptions.map(c => <option key={c} value={c}>{c}</option>)}</select>
              </label>
              <label className="block"><span className="text-sm font-medium">{t("benefitType")}</span>
                <select value={benefit_type} onChange={(e) => setParam("benefit_type", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("allBenefitTypes")}</option>{benefitTypeOptions.map(b => <option key={b} value={b}>{b}</option>)}</select>
              </label>
              <label className="block"><span className="text-sm font-medium">{t("authority")}</span>
                <select value={authority} onChange={(e) => setParam("authority", e.target.value)} className={mobileSelectClass} style={selectStyle}><option value="">{t("allAuthorities")}</option>{authorityOptions.map(a => <option key={a.value} value={a.value}>{authorityLabel(a)}</option>)}</select>
              </label>
            </div>
            <div className="mt-6 sticky bottom-0 pt-3" style={{ background: "var(--surface)" }}>
              <button type="button" onClick={() => setOpen(false)} className="w-full rounded-xl px-4 py-3.5 text-base font-medium min-h-[48px]" style={{ background: "var(--brand)", color: "var(--bg)" }}>
                {t("showSchemes", { count: total.toLocaleString("en-IN") })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
