# Scheme Discover — Design

Date: 2026-12-18 · Status: approach approved by the user (extend the shared `SchemeExplorer`); principle approved: **represent only data we already store, never fabricate.**
Research basis: `docs/research/startupgrantsindia-site-study.md` (their Discover screen).

## Scope change (2026-12-18, user request)
**Add to calendar (.ics download and Google link) was removed. Only the calendar view stays.** Ignore every mention of the .ics route, `calendar.mjs`, `AddToCalendar` and calendar-event details in this doc, the plan (Task 3) and the original prompt; they describe a feature that no longer exists. The profile match rule was also tightened after review: a central scheme is not claimed as a "state match" (only an equal scheme state counts).

## Verified facts (read-only check of the live DB and code, 2026-12-18)
- 4,771 published schemes. `status`: `open` 4,727, `closed` 44, `upcoming` 0 (there is no `active`).
- `closes_at` is set on only 51 schemes (6 in the future; nearest 2027-03-31). `opens_at` is set on 1,049. `benefit_amount` on only 4.
- `is_rolling` is true for 4,720 schemes only because the importer sets `is_rolling = !close` ("no closing date published"). It is NOT a verified rolling window; the UI must never say "Rolling".
- `tags` are verbatim myscheme topic tags (e.g. "women and child" 94, "business & entrepreneurship" 136).
- `who_can_apply`, `benefits`, `how_to_apply` exist as free text for every scheme.
- `public.scheme_eligibility` has no `SELECT` grant for `anon`. We do not use it and do not change that.
- PostgREST returns at most 1,000 rows per request: `getFilterOptions`, `getCategoryCounts`, `getStateCounts` (`.limit(5000)`) only see 1,000 of 4,771 schemes (existing bug).
- `i18n/request.ts` has no English fallback. `localePrefix` is `always` (canonical is `/en`). `src/proxy.ts` excludes `api` from the locale middleware; `/{locale}/dashboard/*` requires a session. `NEXT_PUBLIC_SITE_URL` exists.

## Intent and why
Visitors and signed-in users want to see, in one screen, what exists, what is open, and when it closes — using only facts we actually have. The reference site does this with deadline-led cards, many filters, three views, add-to-calendar and a personal fit hint. UdyamVeda adopts the presentation, not the data we lack.

## Goals
1. Cards show only stored facts: amount (if set), opens/closes dates and days left (if set), authority, coverage/state, status, last-verified.
2. Filters: Topic (stored tags) and deadline windows, in URL params.
3. Sorts: default (last verified), Closing soonest, Best match (signed-in only).
4. Views via `?view=cards|list|calendar` (default `cards`).
5. Add to calendar: `.ics` download + Google Calendar link, only for schemes with a `closes_at`.
6. Signed-in hint "Matches your sector / state" from the active business vs the scheme's own columns.
7. Translated page metadata with a real count; clear canonical/robots policy; one `PAGE_SIZE`; fix the 1,000-row undercount.

## Non-goals / anti-goals
- No fabricated, inferred or estimated values; missing data is simply not shown.
- No database changes: no migrations, grants, new tables. No `scheme_eligibility` reads.
- No beneficiary/stage/founder-type filters (no structured data yet). No eligibility claims.
- No sign-up wall, locked content, sponsored strips, or paid tiers.
- No new runtime dependencies; no client-only filter state; no API-driven client app.
- Not translating scheme DB fields; only `messages/*.json` UI strings.

## Constraints
`AGENTS.md` (mobile-first, 44px targets, safe-area, URL-state params `q,category,status,coverage,benefit_type,authority,page`, `t()` for every string, design tokens not hex, `dashboard-primary-button` for primary CTAs, server-side Supabase reads). `docs/design-system.md`. Tests: `node --test tests/*.test.mjs` for pure logic, Playwright for UI.

## Approaches considered
1. **Extend the shared `SchemeExplorer` in place** (server component; used by `/`, `/dashboard/schemes`, `/dashboard/state-support`). **Chosen.**
2. Separate dashboard-only Discover page. Rejected: duplicates filters/cards/pagination.
3. Client-side app over an API. Rejected: loses SSR and URL state.

## Decisions
**URL params added:** `deadline` (`7|30|90`), `sort` (`closing|best`), `view` (`cards|list|calendar`), `month` (`YYYY-MM`, calendar only), `topic`. Unknown values are ignored. Changing any filter resets `page`.

**Topic filter.** `schemes.tags @> {value}`; options = the 30 most frequent verbatim tags.

**Deadline rules.** `sort=closing` and `deadline=7|30|90` include only schemes with `closes_at >= today (IST)`, ordered by `closes_at` asc. Card text "N days left" / "Closes today" / "Closed" appears only when `closes_at` exists.

**Add to calendar** (only when `closes_at` is set):
- Title `{short_name || name} — Deadline`.
- Description lines, each only if present: `benefit_amount`, our scheme URL, official URL (via `safeExternalUrl`), `Applications open {opens_at}`.
- All-day event: start = `opens_at` if set and ≤ `closes_at`, else `closes_at`; end (exclusive) = `closes_at` + 1 day.
- Reminders 7 days and 1 day before (ICS `VALARM`).
- `GET /api/schemes/{slug}/calendar.ics` plus a Google link (`calendar.google.com/calendar/render?action=TEMPLATE&text&dates&details`). Plain anchors, no JS.

**Profile match hint** (signed-in, active business with `onboarding_done`): `business.sector` = `scheme.category` and `business.state` = `scheme.state` (or `scheme.coverage = central`). Shows "Matches your sector" / "Matches your state"; nothing when neither. `sort=best` puts schemes matching more criteria first, then default order.

**Calendar view.** Month grid of `closes_at` dates (`month` param, default current IST month, prev/next links). Below `md` it renders as an agenda list grouped by date. Empty month shows "No listed closing dates this month." Ignores pagination for that month (cap 500).

**Metadata/canonical.** `generateMetadata` uses `getTranslations` with the real published count. Unfiltered page and `?page=N`: indexable, self-canonical with locale prefix. Any `q/category/status/coverage/benefit_type/authority/deadline/sort/view/month/topic` param: `robots: noindex, follow`, canonical = unfiltered page. Dashboard routes: `noindex`. `i18n/request.ts` deep-merges `en.json` under the active locale as a fallback.

**Left to the builder:** exact copy, icons, visual polish within the design system.

## Risks
- Deadline/amount data is sparse: "closing soon" and the calendar show few schemes; empty states say so plainly.
- Onboarding sector vocabulary may differ from `schemes.category`, so the sector match may under-match; documented, not papered over.
- Deferred until structured data exists: beneficiary/stage/founder-type filters and eligibility-rule matching (needs the `scheme_eligibility` grant and real rows).
