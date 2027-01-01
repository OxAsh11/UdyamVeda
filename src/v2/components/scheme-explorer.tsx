import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { Filters } from "@/v2/components/filters";
import { BookmarkButton } from "@/v2/components/schemes/bookmark-button";
import { CalendarView } from "@/v2/components/schemes/calendar-view";
import { ViewToggle } from "@/v2/components/schemes/view-toggle";
import { MatchBadge } from "@/v2/components/schemes/match-badge";
import { getActiveBusiness } from "@/v2/lib/businesses";
import { formatCategoryLabel } from "@/v2/lib/categories";
import { deadlineInfo, todayInIST } from "@/v2/lib/deadline.mjs";

import { PAGE_SIZE, getCategoryCounts, getEligibilityMatches, getFilterOptions, getPublishedSchemes, getSchemesInMonth, getStateCounts, getTopicOptions, normalizeDeadline, normalizeMonth, normalizeSort, normalizeView } from "@/v2/lib/schemes";
import type { SchemeMatch } from "@/v2/lib/schemes";
import { isStateSlug, toSlug } from "@/v2/lib/states";
import { createClient, getUser } from "@/v2/lib/supabase/server";
import type { Scheme, SchemeFilters } from "@/v2/lib/types";

type SearchParams = Partial<Record<keyof SchemeFilters, string>> & { page?: string; view?: string; month?: string };

type Profile = { sector: string | null; state: string | null; onboarding_done: boolean };
type MatchMap = Map<string, SchemeMatch>;
function emptyMatch(slug: string): SchemeMatch { return { slug, status: "no_data", matched: [], unmatched: [], unchecked: [], boosts: [] }; }

type SchemeExplorerProps = {
  searchParams: Promise<SearchParams>;
  title: string;
  description: string;
  basePath?: string;
  defaults?: SchemeFilters;
};

export async function SchemeExplorer({
  searchParams,
  title,
  description,
  basePath = "/",
  defaults = {},
}: SchemeExplorerProps) {
  const t = await getTranslations("explorer");
  const params = await searchParams;
  const filters: SchemeFilters = {
    q: params.q || defaults.q || "",
    category: params.category || defaults.category || "",
    status: params.status || defaults.status || "",
    coverage: params.coverage || defaults.coverage || "",
    benefit_type: params.benefit_type || defaults.benefit_type || "",
    authority: params.authority || defaults.authority || "",
    deadline: params.deadline || defaults.deadline || "",
    sort: params.sort || defaults.sort || "",
    topic: params.topic || defaults.topic || "",
  };
  const view = normalizeView(params.view);
  const month = normalizeMonth(params.month);
  const user = await getUser();
  const business = user ? await getActiveBusiness(user.id) : null;
  const profile: Profile | null = business?.onboarding_done && (business.sector || business.state)
    ? { sector: business.sector, state: business.state, onboarding_done: true }
    : null;
  // Only honour values the query layer understands, so chips never show a filter that was ignored.
  filters.deadline = normalizeDeadline(filters.deadline);
  const normalizedSort = normalizeSort(filters.sort);
  filters.sort = normalizedSort === "best" && !profile ? "" : normalizedSort;
  const parsed = { ...filters, page: params.page ? Number(params.page) : 1 };
  const [listResult, opts, stateCounts, categoryCounts, topics, calendarItems] = await Promise.all([
    view === "calendar" ? Promise.resolve({ items: [] as Scheme[], total: 0, page: 1, totalPages: 1 }) : getPublishedSchemes(parsed, profile),
    getFilterOptions(),
    getStateCounts(),
    getCategoryCounts(),
    getTopicOptions(),
    view === "calendar" ? getSchemesInMonth(month, filters) : Promise.resolve([] as Scheme[]),
  ]);
  const items = listResult.items;
  const matches = items.length > 0 ? await getEligibilityMatches(items.map(s => s.slug), business as unknown as Record<string, string | null | undefined>) : new Map<string, SchemeMatch>();
  const total = listResult.total;
  const page = listResult.page;
  const totalPages = listResult.totalPages;
  const preserve = { ...filters, month: view === "calendar" ? month : undefined } as Record<string, string | undefined>;
  const pageHref = (targetPage: number) => {
    const query = new URLSearchParams(Object.entries(preserve).filter(([, value]) => value) as [string, string][]);
    if (view !== "cards") query.set("view", view);
    if (targetPage > 1) query.set("page", String(targetPage));
    const search = query.toString();
    return search ? `${basePath}?${search}` : basePath;
  };
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter(targetPage => targetPage === 1 || targetPage === totalPages || Math.abs(targetPage - page) <= 1)
    .reduce<(number | string)[]>((result, targetPage, index, visiblePages) => {
      if (index && targetPage - (visiblePages[index - 1] as number) > 1) result.push("...");
      result.push(targetPage);
      return result;
    }, []);
  const start = items.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const end = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="dashboard-eyebrow text-sm font-medium">{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-serif), ui-serif, serif" }}>{title}</h1>
      <p className="mt-3 max-w-2xl text-sm md:text-base" style={{ color: "var(--muted)" }}>{description}</p>

      <Suspense fallback={null}>
        <Filters opts={{ ...opts, topics }} total={view === "calendar" ? calendarItems.length : total} basePath={basePath} defaults={filters} canSortByFit={Boolean(profile)} />
      </Suspense>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm" style={{ color: "var(--muted)" }}>
        <span>{view === "calendar" ? t("showingRange", { start: calendarItems.length ? 1 : 0, end: calendarItems.length, total: calendarItems.length }) : t("showingRange", { start, end, total })}</span>
        <ViewToggle view={view} basePath={basePath} params={preserve} />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          {view === "calendar" ? (
            <CalendarView monthValue={month} schemes={calendarItems} basePath={basePath} params={preserve} />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-10 text-center" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <p className="font-medium">{t("noResults")}</p>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{t("noResultsHint")}</p>
              <Link href={basePath} className="dashboard-primary-button mt-4 inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-medium">{t("clearFilters")}</Link>
            </div>
          ) : view === "list" ? (
            <SchemeList items={items} profile={profile} viewer={user} matches={matches} />
          ) : (
            <SchemeCards items={items} profile={profile} viewer={user} matches={matches} />
          )}

          {view !== "calendar" && totalPages > 1 && (
            <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label={t("pagination")}>
              <Link href={pageHref(Math.max(1, page - 1))} aria-disabled={page <= 1} className={`inline-flex min-h-[44px] items-center rounded-lg border px-3 py-2.5 text-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`} style={{ borderColor: "var(--line)" }}>{t("previous")}</Link>
              {pages.map((pageNumber, index) => typeof pageNumber === "string" ? (
                <span key={`ellipsis-${index}`} className="px-2 text-sm" style={{ color: "var(--muted)" }}>...</span>
              ) : (
                <Link key={pageNumber} href={pageHref(pageNumber)} aria-current={pageNumber === page ? "page" : undefined} className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium ${pageNumber === page ? "dashboard-primary-button" : ""}`} style={pageNumber === page ? undefined : { borderColor: "var(--line)" }}>{pageNumber}</Link>
              ))}
              <Link href={pageHref(Math.min(totalPages, page + 1))} aria-disabled={page >= totalPages} className={`inline-flex min-h-[44px] items-center rounded-lg border px-3 py-2.5 text-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`} style={{ borderColor: "var(--line)" }}>{t("next")}</Link>
            </nav>
          )}
        </div>

        <BrowseSidebar stateCounts={stateCounts} categoryCounts={categoryCounts} />
      </div>
    </div>
  );
}

function deadlineLabel(t: Awaited<ReturnType<typeof getTranslations>>, scheme: Scheme) {
  const info = deadlineInfo({ closes_at: scheme.closes_at }, todayInIST());
  if (info.kind === "none") return null;
  if (info.kind === "closed") return t("closed");
  if (info.kind === "today") return t("closesToday");
  if (info.days === 1) return t("dayLeft");
  return t("daysLeft", { count: info.days ?? 0 });
}

function formatDate(value: string, locale: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

// `viewer` is passed down by SchemeExplorer so each list makes one auth lookup, not one per component.
// undefined = caller did not look it up (state/category pages), so we do it here.
async function loadViewer(items: Scheme[], viewer?: { id: string } | null) {
  const supabase = await createClient();
  const user = viewer === undefined ? await getUser() : viewer;
  let savedIds = new Set<string>();
  if (user && items.length > 0) {
    const { data } = await supabase.from("saved_schemes").select("scheme_id").eq("user_id", user.id).in("scheme_id", items.map(i => i.id));
    savedIds = new Set((data ?? []).map(row => row.scheme_id as string));
  }
  return { user, savedIds };
}

export async function SchemeCards({ items, viewer, matches }: { items: Scheme[]; profile?: Profile | null; viewer?: { id: string } | null; matches?: MatchMap }) {
  const [t, locale, { user, savedIds }] = await Promise.all([getTranslations("explorer"), getLocale(), loadViewer(items, viewer)]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map(scheme => {
        const deadline = deadlineLabel(t, scheme);
        return (
          <div key={scheme.id} className="dashboard-panel min-w-0 rounded-2xl border p-5">
            <Link href={`/schemes/${scheme.slug}`} className={`block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 `}>
              <h2 className="text-lg font-semibold leading-snug">{scheme.short_name || scheme.name}</h2>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full px-2 py-1" style={{ background: "var(--brand2)", color: "var(--brand)" }}>{scheme.category}</span>
                <span className="rounded-full border px-2 py-1 capitalize" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{scheme.status}</span>
                {deadline && <span className="rounded-full border px-2 py-1" style={{ borderColor: "var(--line)", color: "var(--ink)" }}>{deadline}</span>}
                {scheme.coverage && <span className="rounded-full border px-2 py-1 capitalize" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{scheme.state || scheme.coverage}</span>}
                <MatchBadge status={(matches?.get(scheme.slug) ?? emptyMatch(scheme.slug)).status} matched={(matches?.get(scheme.slug) ?? emptyMatch(scheme.slug)).matched} boosts={(matches?.get(scheme.slug) ?? emptyMatch(scheme.slug)).boosts} t={t} />
              </div>
              <p className="mt-3 line-clamp-2 text-sm" style={{ color: "var(--muted)" }}>{scheme.benefit_amount || scheme.summary || t("defaultDetail")}</p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs" style={{ color: "var(--muted)" }}>
                {scheme.opens_at && <span>{t("opens", { date: formatDate(scheme.opens_at, locale) })}</span>}
                {scheme.closes_at && <span>{t("closes", { date: formatDate(scheme.closes_at, locale) })}</span>}
              </div>
            </Link>
            {user && (
              <div className="mt-3 flex justify-end">
                <BookmarkButton schemeId={scheme.id} initialSaved={savedIds.has(scheme.id)} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

async function SchemeList({ items, viewer, matches }: { items: Scheme[]; profile?: Profile | null; viewer?: { id: string } | null; matches?: MatchMap }) {
  const [t, locale, { user, savedIds }] = await Promise.all([getTranslations("explorer"), getLocale(), loadViewer(items, viewer)]);
  return (
    <div className="space-y-3">
      {items.map(scheme => {
        const deadline = deadlineLabel(t, scheme);
        return (
          <div key={scheme.id} className="dashboard-panel rounded-2xl border p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <Link href={`/schemes/${scheme.slug}`} className="min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                <h2 className="text-base font-semibold leading-snug">{scheme.short_name || scheme.name}</h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full px-2 py-1" style={{ background: "var(--brand2)", color: "var(--brand)" }}>{scheme.category}</span>
                  <span className="rounded-full border px-2 py-1 capitalize" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{scheme.status}</span>
                {deadline && <span className="rounded-full border px-2 py-1" style={{ borderColor: "var(--line)", color: "var(--ink)" }}>{deadline}</span>}
                  {scheme.coverage && <span className="rounded-full border px-2 py-1 capitalize" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>{scheme.state || scheme.coverage}</span>}
                  <MatchBadge status={(matches?.get(scheme.slug) ?? emptyMatch(scheme.slug)).status} matched={(matches?.get(scheme.slug) ?? emptyMatch(scheme.slug)).matched} boosts={(matches?.get(scheme.slug) ?? emptyMatch(scheme.slug)).boosts} t={t} />
                </div>
                <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{scheme.benefit_amount || scheme.summary || t("defaultDetail")}</p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs" style={{ color: "var(--muted)" }}>
                  <span className="truncate">{scheme.authority || t("defaultAuthority")}</span>
                  {scheme.opens_at && <span>{t("opens", { date: formatDate(scheme.opens_at, locale) })}</span>}
                  {scheme.closes_at && <span>{t("closes", { date: formatDate(scheme.closes_at, locale) })}</span>}
                </div>
              </Link>
              {user && (
                <div className="flex items-center gap-2 sm:shrink-0">
                  <BookmarkButton schemeId={scheme.id} initialSaved={savedIds.has(scheme.id)} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

type BrowseSidebarProps = {
  stateCounts: Record<string, number>;
  categoryCounts: { category: string; count: number }[];
};

async function BrowseSidebar({ stateCounts, categoryCounts }: BrowseSidebarProps) {
  const [t, ts] = await Promise.all([
    getTranslations("explorer"),
    getTranslations("states"),
  ]);
  const names = ts.raw("names") as Record<string, string>;
  const states = Object.entries(stateCounts)
    .filter(([state]) => state !== "central")
    .map(([state, count]) => {
      const slug = toSlug(state);
      return { slug, count, label: names[slug] ?? state };
    })
    .filter(item => isStateSlug(item.slug))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 8);
  const categories = categoryCounts.slice(0, 6).map(({ category, count }) => ({
    slug: toSlug(category),
    count,
    label: formatCategoryLabel(category),
  }));

  return (
    <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start">
      <section className="dashboard-panel rounded-2xl border p-4">
        <h2 className="dashboard-eyebrow text-sm font-semibold">{t("browseByState")}</h2>
        <ul className="mt-2">
          {states.map(item => (
            <li key={item.slug}>
              <Link href={`/states/${item.slug}`} className="flex min-h-11 items-center break-words text-sm" style={{ color: "var(--muted)" }}>
                {t("stateCount", { state: item.label, count: item.count })}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/states" className="inline-flex min-h-11 items-center text-sm font-medium" style={{ color: "var(--brand)" }}>{t("viewAllStates")}</Link>
      </section>

      <section className="dashboard-panel mt-6 rounded-2xl border p-4">
        <h2 className="dashboard-eyebrow text-sm font-semibold">{t("browseByCategory")}</h2>
        <ul className="mt-2">
          {categories.map(item => (
            <li key={item.slug}>
              <Link href={`/categories/${item.slug}`} className="flex min-h-11 items-center break-words text-sm" style={{ color: "var(--muted)" }}>
                {t("categoryCount", { category: item.label, count: item.count })}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/categories" className="inline-flex min-h-11 items-center text-sm font-medium" style={{ color: "var(--brand)" }}>{t("viewAllCategories")}</Link>
      </section>
    </aside>
  );
}
