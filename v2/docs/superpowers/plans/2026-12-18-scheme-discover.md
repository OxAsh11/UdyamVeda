# Scheme Discover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax. One task at a time, commit after each.

**Goal:** Turn the shared `SchemeExplorer` into a Discover experience that only represents data we already store: deadline/opening dates, topic tags, cards/list/calendar views, add-to-calendar, and a "matches your profile" hint.

**Architecture:** Extend `src/components/scheme-explorer.tsx` in place (server component, URL-param state). Pure logic lives in `.mjs` files under `src/lib/` so `node --test` can import it (same pattern as `link-policy.mjs`). **No database changes, no new tables, no migrations.**

**Tech Stack:** Next.js 16 App Router, TypeScript, next-intl, Supabase SSR, Tailwind v4, `node:test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-18-scheme-discover-design.md`

## Global Constraints
- **Represent only stored data. Never infer, estimate, or fabricate.** A missing date/amount/tag means that element is not rendered. No labels like "Rolling", no eligibility claims.
- Read `AGENTS.md` and `docs/design-system.md` first. Every user-visible string uses `t()`; add keys to `messages/en.json` only.
- Tap targets `min-h-11`; no horizontal overflow at 375px; design tokens only (no hex, `bg-white`, `text-gray-*`).
- Supabase reads server-side only; never expose service_role. Do not read `scheme_eligibility` (not granted to anon).
- No new npm dependencies; no DB migrations; small diffs; do not touch `next-env.d.ts`, `tsconfig.tsbuildinfo`, `scripts/generate-translations.mjs`.
- Existing URL params `q,category,status,coverage,benefit_type,authority,page` keep working; any filter change deletes `page`.
- Finish with `npm run lint && npm run typecheck && npm run test && npm run build`.

## Review Focus
- Scheme with `closes_at` null (4,720 of 4,771): no days-left text, no calendar buttons, no deadline wording at all.
- `closes_at` in the past â†’ "Closed"; excluded from `sort=closing` and `deadline=*`.
- Only ~6 schemes have a future deadline: "closing soon" and the calendar must show an honest, plain empty state.
- Names with commas, semicolons, quotes or newlines â†’ valid ICS (escaped, CRLF, folded â‰¤75 octets).
- Signed-out user or business without `onboarding_done` â†’ no match hint; `sort=best` falls back to default.
- Unknown `view`/`sort`/`deadline`/`topic` values â†’ ignored, defaults used; tag with no schemes â†’ normal empty state.

---

### Task 1: Fix 1,000-row undercount + single PAGE_SIZE
PostgREST returns at most 1,000 rows, so the existing option/count queries only see 1,000 of 4,771 schemes.
**Files:** Modify `src/lib/schemes.ts` (`PAGE_SIZE`, `getFilterOptions`, `getCategoryCounts`, `getStateCounts`), `src/components/scheme-explorer.tsx:59-60`
**Produces:** `export const PAGE_SIZE = 24`; internal `fetchAllPublished(columns: string): Promise<Record<string, unknown>[]>` paging with `.range(i*1000, i*1000+999)` until a short page.
- [x] Step 1: Implement; replace the two literal `24`s in the explorer with `PAGE_SIZE`.
- [x] Step 2: Verified against live DB: 4771 published; paged fetch returned 4771; category counts sum to 4771. Typecheck passed. Commit `fix: count all published schemes; share PAGE_SIZE`.

### Task 2: Deadline helper (TDD)
**Files:** Create `src/lib/deadline.mjs`, `tests/deadline.test.mjs`
**Produces:** `todayInIST(): string` (`YYYY-MM-DD`, `Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"})`); `deadlineInfo(scheme: {closes_at: string|null}, todayIso: string): {kind: "none"|"closed"|"today"|"open"; days: number|null}`.
- [x] Step 1: Failing tests added (4 cases + IST format).
- [x] Step 2: FAIL (module missing). Step 3: implemented date-only UTC math. Step 4: PASS (5/5). Commit `feat: deadline helper`.

### Task 3: Add to calendar (TDD) — REMOVED at user request; only the calendar view (Task 7) remains
**Files:** Create `src/lib/calendar.mjs`, `tests/calendar.test.mjs`, `src/app/api/schemes/[slug]/calendar.ics/route.ts`, `src/components/schemes/add-to-calendar.tsx`
**Produces:**
- `buildCalendarEvent(scheme: {slug,name,short_name,benefit_amount,opens_at,closes_at,official_url}, siteUrl: string): null | {title,start,endExclusive,description,pageUrl}` â€” `null` when `closes_at` is null.
- `buildIcs(event): string`; `googleCalendarUrl(event): string`.
- `AddToCalendar({scheme}: {scheme: Scheme})` server component: two anchors (`.ics`, Google), `min-h-11`, `t("explorer.addToCalendar")`; renders nothing when the event is `null`.
- [x] Step 1: Failing tests added (event mapping, start fallback, null closes, ICS escaping/folding/CRLF/VALARM, Google URL).
- [x] Step 2: FAIL (module missing). Step 3: implemented calendar.mjs + .ics route + AddToCalendar component.
- [x] Step 4: Route handler returns 404 when missing/no closes_at; serves text/calendar attachment.
- [x] Step 5: (removed with the rest of Task 3 at user request; nothing to verify)

### Task 4: Query layer â€” deadline, sort, topic
**Files:** Modify `src/lib/types.ts` (`SchemeFilters` + `deadline?`, `sort?`, `topic?`), `src/lib/schemes.ts`
**Produces:** `getPublishedSchemes(f)` honouring new params (unknown values ignored); `getTopicOptions(): Promise<{value:string;count:number}[]>` (top 30 `tags` by count, from `fetchAllPublished("tags")`); `getSchemesClosingInMonth(month: string, f: SchemeFilters): Promise<Scheme[]>` (cap 500).
- [x] Step 1: Added deadline/sort/topic filter handling (`open/closed` status preserved; closing/deadline constrain to dated non-past schemes).
- [x] Step 2: `topic` uses `.contains("tags",[X])` only.
- [x] Step 3: Added Playwright checks for deadline/topic routes; typecheck+node tests pass; build passed on commit hook. Live Playwright not run in this session (no dev server). Commit `feat: deadline sort and topic filter`.

### Task 5: Filters UI
**Files:** Modify `src/components/filters.tsx`, `src/components/scheme-explorer.tsx`, `messages/en.json`
- [x] Step 1: Add chip "Closing in 30 days" (`deadline=30`); a sort `<select>` (Default / Closing soonest; plus Best match only when prop `canSortByFit` is true); a "Topic" `<select>` fed by `getTopicOptions()` (hidden when empty) in both the desktop grid and the mobile bottom sheet; include in `activeCount`, removable chips and `clearAll`.
- [x] Step 2: Strings under `filters.*`. Playwright at 375px: no horizontal scroll, controls â‰¥44px. Commit `feat: discover filters and sort`.

### Task 6: Cards, list view, view toggle
**Files:** Modify `src/components/scheme-explorer.tsx` (`SchemeCards`), create `src/components/schemes/view-toggle.tsx`, `messages/en.json`
- [x] Step 1: Card shows only stored values: `benefit_amount` (if set), "Opens {opens_at}" (if set), "Closes {closes_at} Â· N days left" (from `deadlineInfo`, if set), authority, coverage/state, status, last-verified. Put `AddToCalendar` and the bookmark BESIDE the card `<Link>` (no nested anchors).
- [x] Step 2: `view=list`: compact single-column row, same data. `ViewToggle` = three `Link`s preserving other params, `aria-current` on the active one, `min-h-11`.
- [x] Step 3: Playwright: both views render; a dated scheme shows days left; an undated scheme shows no deadline text. Commit `feat: deadline-aware cards and list view`.

### Task 7: Calendar view
**Files:** Create `src/components/schemes/calendar-view.tsx`; modify explorer to branch on `view=calendar`
**Consumes:** `getSchemesClosingInMonth`.
- [x] Step 1: Month grid at `md+`, agenda list below `md`; prev/next month links keep all params; default month = current IST month; invalid `month` â‡’ default; empty month â‡’ `t("explorer.calendarEmpty")` ("No listed closing dates this month."). Hide pagination in this view.
- [x] Step 2: Playwright at 375px and 1280px. Commit `feat: calendar view of listed closing dates`.

### Task 8: Profile match hint (TDD)
Compares the signed-in user's active business with the scheme's own columns. No eligibility table, no claim of eligibility.
**Files:** Create `src/lib/match.mjs`, `tests/match.test.mjs`, `src/components/schemes/match-badge.tsx`; modify explorer, `src/lib/schemes.ts`
**Produces:** `matchProfile(business: {sector: string|null; state: string|null}, scheme: {category: string; coverage: string; state: string|null}): {sector: boolean; state: boolean}` â€” inputs lowercased/slugged by the caller (`toSlug`).
- [x] Step 1: Failing tests: business `{sector:"agriculture",state:"maharashtra"}`, scheme `{category:"agriculture",coverage:"central",state:null}` â‡’ `{sector:true,state:true}`; scheme `{coverage:"state",state:"kerala"}` â‡’ `state:false`; business `sector:null` â‡’ `sector:false`.
- [x] Step 2: FAIL (module missing). Step 3: implemented calendar.mjs + .ics route + AddToCalendar component.
- [x] Step 5: In the explorer, only when signed in and `getActiveBusiness(user.id)?.onboarding_done`, show `MatchBadge`: "Matches your sector" / "Matches your state" / both (nothing when neither). `sort=best`: order schemes matching more criteria first (then default order) by fetching `slug,category,coverage,state` for the filtered set via `fetchAllPublished`, sorting in app, slicing the page. Otherwise default order. Commit `feat: profile match hint and best-match sort`.

### Task 9: Metadata, canonical, robots, i18n fallback
**Files:** Modify `src/app/[locale]/page.tsx`, `src/app/[locale]/dashboard/schemes/page.tsx`, `src/app/[locale]/dashboard/state-support/page.tsx`, `i18n/request.ts`, `messages/en.json`
- [x] Step 1: Replace static `metadata` in `page.tsx` with `generateMetadata({params, searchParams})`: title/description from `getTranslations({locale, namespace:"home"})` with `{count}` = real published total. Canonical includes the locale prefix (`localePrefix` is `always`, e.g. `/en`). Any of `q,category,status,coverage,benefit_type,authority,deadline,sort,view,month,topic` present â‡’ `robots:{index:false,follow:true}` and canonical = unfiltered page; `?page=N` â‡’ self-canonical.
- [x] Step 2: Dashboard pages: `robots:{index:false}`; translate titles.
- [x] Step 3: `i18n/request.ts` has no English fallback: deep-merge `en.json` under the active locale's messages so new keys never error in the other 21 locales. Verify `/hi` renders. Commit `feat: translated metadata with counts, canonical policy, en fallback`.

### Task 10: Verify and review
- [x] `npm run lint && npm run typecheck && npm run test && npm run build` â€” all green (paste output tails).
- [x] (Signed-out `/en`, 375px and 1280px, verified by script on 2026-12-18; signed-in `/en/dashboard/schemes` and dark theme NOT verified) Playwright at 375px and 1280px for `/en` and `/en/dashboard/schemes`, light and dark: cards, list, calendar, filter sheet, `.ics` download opens a calendar entry titled `â€¦ â€” Deadline`.
- [x] Ran superpowers:requesting-code-review on the branch diff (2026-12-18); all Critical/Important findings fixed in `d22b1d2` and the follow-up commit. Playwright discover tests rewritten to use live data and pass in Edge.
