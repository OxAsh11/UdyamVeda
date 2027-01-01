import { unstable_cache } from "next/cache";
import { matchScheme } from "./matching.mjs";

export type SchemeMatch = { slug: string; status: "match" | "partial" | "no_data"; matched: string[]; unmatched: string[]; unchecked: string[]; boosts: string[] };
type EligibilityRow = { scheme_slug: string; field: string; value: string };

export async function getEligibilityMatches(schemeSlugs: string[], business: Record<string, string | null | undefined> | null | undefined): Promise<Map<string, SchemeMatch>> {
  const out = new Map<string, SchemeMatch>();
  const slugs = Array.from(new Set((schemeSlugs || []).filter(Boolean)));
  if (slugs.length === 0) return out;
  const supabase = await createClient();
  const { data, error } = await supabase.from("scheme_eligibility").select("scheme_slug,field,value").in("scheme_slug", slugs);
  if (error) { console.error("scheme_eligibility query error", error.message); for (const slug of slugs) out.set(slug, { slug, status: "no_data", matched: [], unmatched: [], unchecked: [], boosts: [] }); return out; }
  const bySlug = new Map<string, EligibilityRow[]>();
  for (const row of (data ?? []) as EligibilityRow[]) { const list = bySlug.get(row.scheme_slug) ?? []; list.push(row); bySlug.set(row.scheme_slug, list); }
  for (const slug of slugs) { const r = matchScheme(business as Record<string, string | null | undefined>, bySlug.get(slug) ?? []); out.set(slug, { slug, status: r.status, matched: r.matched, unmatched: r.unmatched, unchecked: r.unchecked, boosts: r.boosts ?? [] }); }
  return out;
}
import { createClient as createPublicClient } from "@supabase/supabase-js";
import { createClient } from "@/v2/lib/supabase/server";
import { safeExternalUrl } from "@/v2/lib/safe-links";
import { todayInIST } from "./deadline.mjs";
import { matchProfile } from "./match.mjs";
import { toSlug } from "./states";
import type { Scheme, SchemeFilters } from "./types";


export const PAGE_SIZE = 24;

const SCAN_PAGE = 1000; // PostgREST returns at most 1,000 rows per request.

// Reads every published row for the option/count helpers. This is public catalogue data, so it uses a plain anon
// client (no cookies) and can be cached across requests. Pages are fetched in parallel; any error throws so a
// failed scan is never cached.
async function scanPublished(columns: string): Promise<Record<string, unknown>[]> {
  const supabase = createPublicClient(process.env.NEXT_PUBLIC_V2_SUPABASE_URL!, process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const head = await supabase.from("schemes").select("id", { count: "exact", head: true }).eq("is_published", true);
  if (head.error) throw new Error(head.error.message);
  const pages = Math.max(1, Math.ceil((head.count ?? 0) / SCAN_PAGE));
  const batches = await Promise.all(Array.from({ length: pages }, async (_, i) => {
    const { data, error } = await supabase.from("schemes").select(columns).eq("is_published", true).order("id").range(i * SCAN_PAGE, (i + 1) * SCAN_PAGE - 1);
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Record<string, unknown>[];
  }));
  return batches.flat();
}

// One scan shared by every option/count helper, cached for 10 minutes (the data only changes when the sync job runs).
const cachedFacetRows = unstable_cache(() => scanPublished("category,status,coverage,benefit_type,authority,state,tags"), ["scheme-facet-rows-v1"], { revalidate: 600 });
async function facetRows(): Promise<Record<string, unknown>[]> {
  try {
    return await cachedFacetRows();
  } catch (error) {
    console.error("published rows scan error", error instanceof Error ? error.message : error);
    return [];
  }
}

async function fetchAllPublishedFiltered(f: SchemeFilters): Promise<Scheme[]> {
  const supabase = await createClient();
  const pageSize = 1000;
  const rows: Scheme[] = [];
  for (let from = 0; ; from += pageSize) {
    let q = supabase.from("schemes").select("*").eq("is_published", true);
    q = applyCommonFilters(q, f);
    q = applyDeadlineFilter(q, f);
    const { data, error } = await q
      .order("last_verified_at", { ascending: false, nullsFirst: false })
      .order("name")
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) {
      console.error("filtered rows query error", error.message);
      return [];
    }
    const batch = (data ?? []) as Scheme[];
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

// PostgREST .or()/.contains() take a comma/paren/brace-delimited grammar: strip reserved characters from user input.
function cleanTerm(value: string) {
  return value.replace(/[,()"\\%*{}]/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeDeadline(value?: string) {
  return value === "7" || value === "30" || value === "90" ? value : "";
}

function normalizeSort(value?: string) {
  return value === "closing" || value === "best" ? value : "";
}

function normalizeView(value?: string) {
  return value === "cards" || value === "list" || value === "calendar" ? value : "cards";
}

export function normalizeMonth(value?: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(value ?? ""));
  if (!m) return todayInIST().slice(0, 7);
  const month = Number(m[2]);
  const year = Number(m[1]);
  if (month < 1 || month > 12 || year < 1900 || year > 2100) return todayInIST().slice(0, 7);
  return `${m[1]}-${m[2]}`;
}

function monthBounds(month: string) {
  const [y, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const end = `${month}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

// Supabase's query builder type is not practical to express generically here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyCommonFilters(q: any, f: SchemeFilters) {
  const term = f.q ? cleanTerm(f.q) : "";
  if (term) q = q.or(`name.ilike.%${term}%,summary.ilike.%${term}%,authority.ilike.%${term}%,category.ilike.%${term}%`);
  if (f.category) q = q.eq("category", f.category);
  if (f.status) q = q.eq("status", f.status);
  if (f.coverage) q = q.eq("coverage", f.coverage);
  if (f.benefit_type) q = q.eq("benefit_type", f.benefit_type);
  if (f.authority) q = q.eq("authority", f.authority);
  if (f.sector) q = q.eq("category", f.sector);
  const stateTerm = f.state ? cleanTerm(f.state) : "";
  if (stateTerm) q = q.or(`state.eq.${stateTerm},coverage.eq.central`);
  if (f.topic && !/[{},"\\]/.test(f.topic)) q = q.contains("tags", [f.topic]);
  return q;
}

// Supabase's query builder type is not practical to express generically here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyDeadlineFilter(q: any, f: SchemeFilters) {
  const deadline = normalizeDeadline(f.deadline);
  const sort = normalizeSort(f.sort);
  if (!deadline && sort !== "closing") return q;
  const today = todayInIST();
  q = q.not("closes_at", "is", null).gte("closes_at", today);
  if (deadline) {
    const end = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, Number(today.slice(8, 10)) + Number(deadline)));
    const endIso = end.toISOString().slice(0, 10);
    q = q.lte("closes_at", endIso);
  }
  return q;
}

export async function getDashboardSchemeCounts() {
  const empty = { total: null, open: null, central: null, state: null };
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return empty;

  try {
    return await cachedSchemeCounts();
  } catch (error) {
    console.error("scheme counts error", error instanceof Error ? error.message : error);
    return empty;
  }
}

// Public catalogue counts, cached for 10 minutes (they only change when the sync job runs). Errors throw so a failure is never cached.
const cachedSchemeCounts = unstable_cache(async () => {
  const supabase = createPublicClient(process.env.NEXT_PUBLIC_V2_SUPABASE_URL!, process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const published = () => supabase.from("schemes").select("id", { count: "exact", head: true }).eq("is_published", true);
  const [all, open, central, state] = await Promise.all([
    published(),
    published().eq("status", "open"),
    published().eq("coverage", "central"),
    published().eq("coverage", "state"),
  ]);
  const failed = [all, open, central, state].find(r => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  return { total: all.count ?? 0, open: open.count ?? 0, central: central.count ?? 0, state: state.count ?? 0 } as { total: number | null; open: number | null; central: number | null; state: number | null };
}, ["scheme-counts-v1"], { revalidate: 600 });

export async function getPublishedSchemes(
  f: SchemeFilters & { page?: number },
  profile?: { sector: string | null; state: string | null; onboarding_done?: boolean } | null
) {
  const page = Math.max(1, Number(f.page) || 1);
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) {
    return { items: [] as Scheme[], total: 0, page, pageSize: PAGE_SIZE, totalPages: 1 };
  }
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const sort = normalizeSort(f.sort);

  if (sort === "best" && profile?.onboarding_done && (profile.sector || profile.state)) {
    const rows = await fetchAllPublishedFiltered(f);
    const sector = profile.sector ? toSlug(profile.sector) : null;
    const state = profile.state ? toSlug(profile.state) : null;
    const score = (s: Scheme) => {
      const m = matchProfile({ sector, state }, { category: s.category ? toSlug(s.category) : null, coverage: s.coverage ? toSlug(s.coverage) : null, state: s.state ? toSlug(s.state) : null });
      return Number(m.sector) + Number(m.state);
    };
    const scores = new Map(rows.map(r => [r.id, score(r)]));
    rows.sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0));
    const total = rows.length;
    return { items: rows.slice(from, to + 1), total, page, pageSize: PAGE_SIZE, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  }

  const supabase = await createClient();

  let q = supabase.from("schemes").select("*", { count: "exact" }).eq("is_published", true);
  q = applyCommonFilters(q, f);
  q = applyDeadlineFilter(q, f);
  if (sort === "closing") {
    q = q.order("closes_at", { ascending: true, nullsFirst: false }).order("name");
  } else {
    q = q.order("last_verified_at", { ascending: false, nullsFirst: false }).order("name");
  }

  const { data, error, count } = await q.range(from, to);
  if (error) { console.error("schemes query error", error.message); return { items: [] as Scheme[], total: 0, page, pageSize: PAGE_SIZE, totalPages: 1 }; }
  const total = count ?? 0;
  return { items: (data as Scheme[]) ?? [], total, page, pageSize: PAGE_SIZE, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getSchemeBySlug(slug: string): Promise<Scheme | null> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("schemes").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (!data) return null;
  const scheme = data as Scheme;
  return { ...scheme, official_url: safeExternalUrl(scheme.official_url), apply_url: safeExternalUrl(scheme.apply_url) };
}

export async function getSchemesByCategory(category: string): Promise<{ items: Scheme[]; total: number }> {
  const empty = { items: [] as Scheme[], total: 0 };
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return empty;

  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("schemes")
    .select("*", { count: "exact" })
    .eq("is_published", true)
    .eq("category", category)
    .order("last_verified_at", { ascending: false, nullsFirst: false })
    .order("name")
    .limit(200);

  if (error) { console.error("category schemes query error", error.message); return empty; }
  return { items: (data as Scheme[]) ?? [], total: count ?? 0 };
}

export async function getStateSchemes(state: string): Promise<{ items: Scheme[]; total: number }> {
  const empty = { items: [] as Scheme[], total: 0 };
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return empty;

  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("schemes")
    .select("*", { count: "exact" })
    .eq("is_published", true)
    .or(`state.eq."${state}",coverage.eq.central`)
    .order("last_verified_at", { ascending: false, nullsFirst: false })
    .order("name")
    .limit(200);

  if (error) { console.error("state schemes query error", error.message); return empty; }
  return { items: (data as Scheme[]) ?? [], total: count ?? 0 };
}

export async function getCategoryCounts(): Promise<{ category: string; count: number }[]> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return [];
  const rows = await facetRows();
  const counts = new Map<string, number>();
  for (const row of rows) {
    const category = typeof row.category === "string" ? row.category.trim() : "";
    if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return Array.from(counts, ([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

export async function getStateCounts(): Promise<Record<string, number>> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return {};
  const rows = await facetRows();
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const state = typeof row.state === "string" ? row.state.trim() : "";
    if (state) counts[state] = (counts[state] ?? 0) + 1;
    if (row.coverage === "central") counts.central = (counts.central ?? 0) + 1;
  }
  return counts;
}

export async function getFilterOptions() {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) {
    return { categories: [] as string[], statuses: [] as string[], coverages: [] as string[], benefitTypes: [] as string[], authorities: [] as { value: string; count: number }[] };
  }
  const rows = await facetRows();
  const uniq = (k: string) => Array.from(new Set(rows.map(r => String(r[k] ?? "")).filter(Boolean))).sort();
  const authorities = Array.from(
    rows.reduce((m, r) => {
      const value = typeof r.authority === "string" ? r.authority.trim() : "";
      if (value) m.set(value, (m.get(value) ?? 0) + 1);
      return m;
    }, new Map<string, number>())
  ).map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  return { categories: uniq("category"), statuses: uniq("status"), coverages: uniq("coverage"), benefitTypes: uniq("benefit_type"), authorities };
}

export async function getTopicOptions(): Promise<{ value: string; count: number }[]> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return [];
  const rows = await facetRows();
  const counts = new Map<string, number>();
  for (const row of rows) {
    const tags = Array.isArray(row.tags) ? row.tags : [];
    for (const t of tags) {
      const value = typeof t === "string" ? t.trim() : "";
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return Array.from(counts, ([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    .slice(0, 30);
}

// Schemes whose stored opening or closing date falls in the month (both dates are shown on the calendar).
export async function getSchemesInMonth(monthValue: string, f: SchemeFilters): Promise<Scheme[]> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return [];
  const supabase = await createClient();
  const month = normalizeMonth(monthValue);
  const { start, end } = monthBounds(month);
  let q = supabase.from("schemes").select("*").eq("is_published", true).or(`and(opens_at.gte.${start},opens_at.lte.${end}),and(closes_at.gte.${start},closes_at.lte.${end})`);
  q = applyCommonFilters(q, f);
  const { data, error } = await q.order("name").limit(500);
  if (error) { console.error("calendar month query error", error.message); return []; }
  return (data as Scheme[]) ?? [];
}

export { normalizeDeadline, normalizeSort, normalizeView };
