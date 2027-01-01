"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/v2/i18n/navigation";
import { BookmarkButton } from "@/v2/components/schemes/bookmark-button";
import { ChevronRight } from "lucide-react";
import type { Scheme } from "@/v2/lib/types";

export function SavedSchemesList({ initialItems }: { initialItems: Scheme[] }) {
  const t = useTranslations("explorer");
  const td = useTranslations("dashboard");
  const ts = useTranslations("saved");
  const locale = useLocale();
  const [items, setItems] = useState(initialItems);

  return (
    <div>
      <h1 className="dashboard-ink mb-6 text-2xl font-bold">
        {td("savedSchemes")} <span className="dashboard-muted text-base font-semibold">({items.length})</span>
      </h1>
      {items.length === 0 ? (
        <Link
          href="/dashboard/schemes"
          className="dashboard-panel flex min-h-11 items-center justify-between gap-4 rounded-2xl border p-5 transition hover:border-indigo-300"
        >
          <p className="text-sm dashboard-muted">{ts("empty")}</p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600">
            {td("exploreSchemes")} <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
          </span>
        </Link>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((scheme) => (
            <div key={scheme.id} className="relative min-w-0">
              <Link
                href={`/schemes/${scheme.slug}`}
                className="dashboard-panel block h-full min-w-0 rounded-2xl border p-5 pr-16 transition-shadow hover:shadow-sm active:scale-[0.99]"
              >
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full px-2 py-1" style={{ background: "var(--brand2)", color: "var(--brand)" }}>{scheme.category}</span>
                  <span className="rounded-full border px-2 py-1 capitalize" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{scheme.status}</span>
                  {scheme.coverage && <span className="rounded-full border px-2 py-1 capitalize" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{scheme.coverage}{scheme.state ? ` · ${scheme.state}` : ""}</span>}
                </div>
                <h2 className="mt-3 text-lg font-semibold leading-snug">{scheme.short_name || scheme.name}</h2>
                <p className="mt-2 line-clamp-2 text-sm dashboard-muted">{scheme.benefit_amount || scheme.summary || t("defaultDetail")}</p>
                <div className="mt-4 flex items-center justify-between gap-3 text-xs dashboard-muted">
                  <span className="min-w-0 truncate">{scheme.authority || t("defaultAuthority")}</span>
                  <span className="shrink-0">{scheme.last_checked_at ? t("checked", { date: new Date(scheme.last_checked_at).toLocaleDateString(locale) }) : scheme.last_verified_at ? t("updated", { date: new Date(scheme.last_verified_at).toLocaleDateString(locale) }) : t("sourceLinked")}</span>
                </div>
              </Link>
              <div className="absolute right-3 top-3">
                <BookmarkButton schemeId={scheme.id} initialSaved onRemoved={() => setItems((prev) => prev.filter((s) => s.id !== scheme.id))} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
