# Public Content Port Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give logged-out visitors of UdyamVedaNewSite the full public content of udyamveda.in (landing, rich scheme guides, insights, sectors, disclaimer, copy parity), rendered in the New Site's design system, while the app stays behind login.

**Architecture:** Server-rendered public pages under `src/app/[locale]/*` that read Supabase through `src/lib/*` and use `theme.css` tokens and `dashboard-*` classes. The old repo is a *content and structure* source only: nothing from `patra.css`, `vv-*` CSS, or its fonts is copied. Rich guide content (the old repo's static JSON guides) moves into one new Supabase table and is rendered as extra sections on the existing `/schemes/[slug]` page.

**Tech Stack:** Next.js App Router, TypeScript, next-intl (23 locales), Supabase SSR, Tailwind v4, Playwright (`npm run test:e2e`), `node --test tests/*.test.mjs` (`npm run test`), Node 24.

**Spec:** `docs/superpowers/specs/2026-12-18-public-content-port-design.md`
**Old-repo source of truth:** `origin/main` @ `418e687` of `C:\git_projects\UdyamVeda`, read from the side worktree `C:\Users\Saurao\AppData\Local\Temp\claude\s\557823345206\scratchpad\uv-latest` (called `OLD/` below). Re-create with `git -C C:\git_projects\UdyamVeda worktree add --detach <dir> origin/main` if it is gone.

## Global Constraints

- Design system is `docs/design-system.md` + `src/app/theme.css` (latest, commit `c23909b`). No hardcoded hex, no `bg-white`, no `text-gray-*`. Primary CTA = `dashboard-primary-button`; green (`--brand`/`--brand2`) only for category badges, status pills, auth buttons.
- Every user-visible string through `t()` / `getTranslations`; add keys to `messages/en.json`, other locales via `scripts/generate-translations.mjs`. Never translate scheme DB fields.
- Mobile-first: touch targets `min-h-11`, no horizontal overflow at 375px, verified in light and dark.
- Preserve URL filter params `q,category,status,coverage,benefit_type,authority,page`.
- Never invent scheme facts, counts or dates. Counts come from Supabase. Show source, last-verified, official link.
- `service_role` key never in client code or committed; seeding runs from a local script using `.env.local`.
- Keep static pages static: do not call `cookies()`/`getUser()` in `[locale]/layout.tsx` (it would make `force-static` pages dynamic).
- Finish gate: `npm run lint && npm run typecheck && npm run test && npm run build`.
- Working tree already has unrelated edits (`messages/ta.json`, `next-env.d.ts`, `scripts/generate-translations.mjs`, `tsconfig.tsbuildinfo`, `.next-dev-3021.log`). Never `git add -A`; stage only the files a task names.

## Review Focus

1. Logged-out visitor taps Save/Track/Apply on a public page: must land on login/signup and return to the same page via `?next=` (tested in Task 1).
2. Old bookmarked links `/schemes?q=fish&page=2` and `/?q=fish`: filters must still work on `/schemes`; `/?q=...` should forward to `/schemes?q=...` (Task 2).
3. A state or category with zero guides (old site shows "no guides yet"): map and category grid must show an honest empty state, not "0 guides" links to empty pages (Task 4, 6).
4. Supabase slow/down: landing and guide pages must degrade (no 500; counts hidden, not faked) (Task 3).
5. Right-to-left and long-script locales (`ur`, `ks`, `sd`, `ta`): landing hero, chips and map legend must not overflow at 375px (Task 12).

---

## File Structure

| Path | Responsibility |
|---|---|
| `src/components/auth-nav.tsx` (new, client) | Logged-out: Log in / Sign up; logged-in: Dashboard. Uses `src/lib/supabase/client.ts` |
| `src/components/app-chrome.tsx` (mod) | New nav/footer IA, uses `AuthNav` |
| `src/app/[locale]/schemes/page.tsx` (mod) | Hosts `SchemeExplorer` (was a redirect) |
| `src/app/[locale]/page.tsx` (mod) | Landing page |
| `src/lib/landing.ts` (new) | `getLandingStats()` cached server read |
| `src/lib/india-map.ts` (new) | Map geometry (ported data) + `STATE_CODE_TO_SLUG` |
| `src/components/public/india-map.tsx`, `category-art.tsx`, `activity-art.tsx` (new) | Token-coloured SVG components |
| `src/lib/guides.ts` (new) | `getSchemeGuide(slug)`; types for the rich guide |
| `src/components/schemes/guide-sections.tsx` (new) | Rich sections on scheme detail |
| `supabase/migrations/2026121xxxxxxx_scheme_guides.sql` (new) | `public.scheme_guides` |
| `scripts/seed-scheme-guides.mjs` (new) | Loads OLD JSON guides into the table |
| `src/app/[locale]/{insights,sectors/[sector],disclaimer}/page.tsx` (new) | Missing public routes |
| `src/lib/public-resources.ts` (new) | Typed port of `OLD/src/lib/marketing/resources.ts` |
| `tests/public-*.spec.ts`, `tests/public-i18n.test.mjs` (new) | E2E + message-key checks |

---

### Task 1: Auth-aware public chrome and new nav/footer

**Files:**
- Create: `src/components/auth-nav.tsx`
- Modify: `src/components/app-chrome.tsx` (nav block lines ~22-34, footer lists)
- Test: `tests/public-chrome.spec.ts`

**Interfaces:**
- Produces: `AuthNav(): JSX.Element` (client). Links via `Link` from `@/../i18n/navigation`.

- [ ] **Step 1: Write failing tests** in `tests/public-chrome.spec.ts`: (a) logged out on `/en`: `getByRole('link',{name:'Log in'})` and `'Sign up'` visible, no link named `Dashboard`; (b) after signing in using the helper in `tests/auth-flow.spec.ts`, `Dashboard` visible and `Log in` absent; (c) logged-out click of the Save control on a scheme page lands on `/en/login?next=` containing that scheme path.
- [ ] **Step 2: Run** `npx playwright test tests/public-chrome.spec.ts` → FAIL.
- [ ] **Step 3: Implement `AuthNav`** with `supabase.auth.getSession()` in an effect; render nothing for the first paint (no layout shift: reserve `min-w` slot). "Sign up" uses `dashboard-primary-button`, "Log in" the secondary style.
- [ ] **Step 4: Update `AppChrome`** nav: Schemes (`/schemes`), Find schemes (`/start`), Guides (`/blogs`), News (`/news`), Insights (`/insights`), Government (`/government`), then `AuthNav`, language switcher, theme toggle. Remove the hard-coded Dashboard link. Footer: Explore (all schemes → `/schemes`, categories, states, resource library, government portals, insights), Learn (+ about), Legal (+ `/disclaimer`). Add keys to `en.json` (`nav.insights`, `nav.login`, `nav.signup`, `footer.insights`, `footer.disclaimer`...).
- [ ] **Step 5: Verify** tests pass; check 375px nav wraps without horizontal scroll.
- [ ] **Step 6: Commit** `feat: auth-aware public header and footer`.

### Task 2: Explorer moves to `/schemes`, `/` freed for the landing page

**Files:**
- Modify: `src/app/[locale]/schemes/page.tsx`, `src/app/[locale]/page.tsx`, `src/components/scheme-explorer.tsx`, `src/components/filters.tsx`, `src/app/sitemap.ts`, any `href="/"` that meant "the list"
- Test: `tests/public-schemes-route.spec.ts`

**Interfaces:**
- Produces: `/schemes` renders `SchemeExplorer` with the same `searchParams` contract as today; `/` with any of the filter params issues a redirect to `/schemes?...` (keeps old shared links alive).

- [ ] **Step 1: Tests:** `/en/schemes?q=fish&category=…&page=2` shows filtered, paginated list and the pagination links keep the params and point at `/schemes`; `/en?q=fish` redirects to `/en/schemes?q=fish`; canonical on `/schemes` is `/schemes`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** `schemes/page.tsx` takes over the body of today's `page.tsx` (metadata, `force-dynamic`, `getTranslations("home")` strings move to a new `explorer.*`/`schemesPage.*` namespace); `page.tsx` for now redirects only when filter params are present, otherwise keeps rendering the explorer until Task 6. Update internal links and `generateMetadata` canonical; add `/schemes` to the sitemap.
- [ ] **Step 4: Run** tests + `tests/scheme-rendering.spec.ts` (regression) → PASS.
- [ ] **Step 5: Commit** `feat: serve scheme explorer at /schemes`.

### Task 3: Landing stats read (counts from Supabase)

**Files:**
- Create: `src/lib/landing.ts`
- Test: `tests/public-landing-stats.test.mjs` (pure helper) + covered by Task 6 e2e

**Interfaces:**
- Consumes: `getCategoryCounts(): {category,count}[]`, `getStateCounts(): Record<string,number>` from `src/lib/schemes.ts`.
- Produces: `getLandingStats(): Promise<{ total: number; stateCount: number; byState: Record<string, number>; byCategory: {category:string; count:number}[]; indiaWide: number; ok: boolean }>`; revalidate 3600 via `unstable_cache`. On Supabase error returns `ok:false` and empty collections.

- [ ] **Step 1: Failing test:** with a stubbed reader, `ok:false` input yields zeros and `ok:false`; sorted categories are by count desc; `indiaWide` equals schemes with `coverage = 'central'`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** First check how `getStateCounts` keys its record (state name vs slug) and normalise to `stateSlugs` from `src/lib/states.ts`. **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: cached landing stats`.

### Task 4: Map and art components in design-system tokens

**Files:**
- Create: `src/lib/india-map.ts` (copy geometry from `OLD/src/lib/marketing/india-map.ts`, generated from Survey of India data; keep the header comment; add `STATE_CODE_TO_SLUG: Record<string, StateSlug>`), `src/components/public/india-map.tsx`, `category-art.tsx`, `activity-art.tsx`
- Test: `tests/public-map.spec.ts`

**Interfaces:**
- Produces: `IndiaMap({ counts, hrefFor, labels })`, `StateMapLegend()`, `CategoryArt({ categoryKey, size? })`, `ActivityArt({ art })`. SVG uses `currentColor` and `var(--brand)`, `var(--brand2)`, `var(--line)`; fill steps (1–9, 10–49, 50–99, 100+, none) computed with `color-mix` on tokens so dark mode is automatic. Disputed-area patches (`XX`) rendered with `var(--line)` hatch and an accessible note.

- [ ] **Step 1: Failing tests:** every state in `stateSlugs` is reachable from some map shape; a state with count 0 renders a non-link shape with "no guides yet" in its tooltip; tapping a state on a 375px viewport shows its count (touch, not only hover) and a link to `/states/<slug>`; dark theme fills differ from light.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** (client component only for the tooltip; shapes server-rendered). Redraw category and activity drawings as simple `currentColor` line icons (old Patra drawings are geometry reference only). One category colour mapping uses only brand/ink/muted/indigo tokens, no new hues.
- [ ] **Step 4: Run** → PASS. **Step 5: Commit** `feat: state map and art components`.

### Task 5: Landing, insights, sectors and disclaimer strings

**Files:**
- Modify: `messages/en.json`; run `node scripts/generate-translations.mjs`
- Test: `tests/public-i18n.test.mjs`

**Interfaces:**
- Produces namespaces `landing`, `insights`, `sectors`, `disclaimer`, `publicResources` with the copy from `OLD/src/app/page.tsx` (hero, "What do you run?", state/category/featured/how-we-check/closing) and the old insights/sectors/disclaimer pages. Placeholders use `{count}` etc. so numbers stay out of strings.

- [ ] **Step 1: Failing test:** for every locale file, each key under those namespaces exists and is non-empty; no value contains a bare digit run that matches a known stat ("822", "30").
- [ ] **Step 2: Run** `npm run test` → FAIL. **Step 3:** author en strings; run generator. Review generated `hi` and `ta` for the hero line. **Step 4:** PASS. **Step 5: Commit** `feat: i18n strings for public pages`.

### Task 6: Landing page at `/[locale]`

**Files:**
- Modify: `src/app/[locale]/page.tsx`
- Create: `src/components/public/landing-*.tsx` only if the page exceeds ~150 lines
- Test: `tests/public-landing.spec.ts`

**Interfaces:**
- Consumes: `getLandingStats()`, `IndiaMap`, `CategoryArt`, `ActivityArt`, `formatCategoryLabel`.
- Produces: sections in order: hero (`dashboard-hero`; H1, lede, primary `Check what you qualify for` → `/start`, secondary Sign up via `AuthNav` rules, text link "browse all {count} guides" → `/schemes`); quick-intent chips → `/categories/<slug>`; "What do you run?" six chips → `/schemes?q=<term>` (fish, poultry, food processing, manufactur, service, startup); state map + legend + India-wide count; category grid with counts; featured guides (see Task 8 for data; until then, three most recently verified schemes); guides & blogs row from `getPublishedArticles("guide")`; "How we check" panel → `/methodology`; closing CTA.

- [ ] **Step 1: Failing tests:** logged out sees hero H1, `Check what you qualify for` link to `/start`, "Log in"; displayed total equals the count the API returns (compare against a Supabase head count in the test); zero-guide states are non-links; no horizontal overflow at 375px; light and dark screenshots exist; with Supabase blocked (route abort) the page still renders hero and hides numbers.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** as server component, `revalidate = 3600`, JSON-LD `Organization` + `WebSite` from old `layout.tsx`/`seo` (port the shape, set URLs from `NEXT_PUBLIC_SITE_URL`). **Step 4:** PASS. **Step 5: Commit** `feat: landing page`.

### Task 7: `scheme_guides` table, loader and seed

**Files:**
- Create: `supabase/migrations/<timestamp>_scheme_guides.sql`, `scripts/seed-scheme-guides.mjs`, `src/lib/guides.ts`
- Test: `tests/public-guides.test.mjs`

**Interfaces:**
- Produces table `public.scheme_guides(myscheme_slug text primary key, guide jsonb not null, source_checked_on date, recheck jsonb, verification_due jsonb, updated_at timestamptz default now())` with RLS: public `select`, no public write. `getSchemeGuide(slug: string): Promise<SchemeGuide | null>` (React `cache`).
- Seed reads `OLD/src/lib/enriched/{pilot-guides.ts,batch1-guides.json,gujarat-guides.json,state-guides.json,guide-rechecks.json,verification-due.json}`, applies the old `TERM_CORRECTIONS` / Udyam annotation rules, pilots win on slug collision, upserts in batches of 200, prints inserted/updated/skipped counts.

- [ ] **Step 1: Failing test:** the transform function (exported from the script) maps one fixture from each source file to a row; a pilot overrides a generated guide of the same slug; a guide with `recheck` hides `verification_due`; a guide whose `sourceCheckedOn` is newer than the due evidence clears the due note (same rule as old `guideVerificationDue`).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** migration + transform + loader. Match old guides to `public.schemes.slug` by `myschemeSlug`; report guides with no matching scheme and do not insert them.
- [ ] **Step 4:** PASS; dry-run against the dev DB, review the unmatched list with the owner before the real seed. **Step 5: Commit** `feat: scheme_guides table and seed`.

### Task 8: Rich guide sections on `/schemes/[slug]`

**Files:**
- Create: `src/components/schemes/guide-sections.tsx`
- Modify: `src/app/[locale]/schemes/[slug]/page.tsx`
- Test: `tests/public-guide-page.spec.ts`

**Interfaces:**
- Consumes: `getSchemeGuide(slug)`.
- Produces: `GuideSections({ guide })` rendering, only when data exists: "Good fit if / Probably not if", self-check list, benefits table, worked example labelled illustrative, numbered steps with official links, documents, FAQs, related links, `verification due` notice and `term ended` notice (`auth-alert data-tone="notice"`). Page keeps today's facts block, source, last-verified and official link unchanged and above the extra sections.

- [ ] **Step 1: Failing tests:** a seeded guide shows each section; a scheme without a guide renders exactly as before; the verification-due note shows the evidence date and never claims the scheme is closed; save/apply controls send logged-out users to login with `next`.
- [ ] **Step 2–4:** run, implement with `dashboard-panel`, run. Each section is a `dashboard-panel`, no new CSS classes unless one is added to `theme.css` and documented in `docs/design-system.md`.
- [ ] **Step 5: Commit** `feat: rich guide sections on scheme page`. Then replace the Task 6 featured-guides stand-in with guides that have `chart` data (old picks: `idex`, `aa`, `ttdf`, `aogeusy`) when those slugs exist in `scheme_guides`; otherwise keep the stand-in.

### Task 9: Insights, sectors and resource library

**Files:**
- Create: `src/lib/public-resources.ts`, `src/app/[locale]/insights/page.tsx`, `src/app/[locale]/sectors/[sector]/page.tsx`
- Modify: `src/app/[locale]/resources/page.tsx` (add library index if missing; keep `[slug]`)
- Test: `tests/public-collections.spec.ts`

**Interfaces:**
- Produces: `PUBLIC_RESOURCES: Resource[]` typed as in `OLD/src/lib/marketing/resources.ts`, each item carrying `sourceUrl`; `getInsights()`, `getSectorResources(sector: 'fisheries')`.

- [ ] **Step 1: Failing tests:** `/insights` lists items each with source link and date; `/sectors/fisheries` renders; `/sectors/unknown` is 404; both pages declare `robots: noindex` (the old site marks these thin "preview" pages noindex).
- [ ] **Step 2–4:** implement with the Public page template from design-system §10. Port only items that have a real `sourceUrl`; list any item without one for the owner instead of shipping it.
- [ ] **Step 5: Commit** `feat: insights and fisheries sector pages`.

### Task 10: Disclaimer page and legal/about/methodology parity

**Files:**
- Create: `src/app/[locale]/disclaimer/page.tsx`
- Modify: `about`, `methodology`, `government`, `grievance`, `privacy`, `terms`, `cookies`, `accessibility` pages and their `messages` keys as the diff dictates
- Test: `tests/public-parity.spec.ts`

- [ ] **Step 1:** For each of the 9 pages produce a diff table (old text from `OLD/src/app/<page>/page.tsx` vs current New Site message keys) in `docs/superpowers/plans/2026-12-18-parity-report.md`: same / old newer / new newer / differs. Owner decides ties; default is the New Site text where it was edited after 2026-12-15.
- [ ] **Step 2: Failing tests:** `/disclaimer` renders and is linked from the footer; each page contains its H1 and the agreed key sentences from the report; grievance page shows the contact email the owner confirms (old site publishes `ashish@udyamveda.in`; confirm before copying).
- [ ] **Step 3–4:** implement via `static-page.tsx`, run. **Step 5: Commit** `feat: disclaimer page and public copy parity`.

### Task 11: SEO, sitemap and consent-gated analytics

**Files:**
- Modify: `src/app/sitemap.ts`, `src/app/robots.ts`, page `generateMetadata` for new routes
- Test: `tests/public-seo.spec.ts`

- [ ] **Step 1: Failing tests:** sitemap contains `/`, `/schemes`, `/insights`, `/disclaimer`, every `/states/*`, `/categories/*`, and guide/scheme URLs, each with locale alternates; landing has JSON-LD `Organization` and `WebSite`; insights/sectors are `noindex`; `/dashboard` and `/onboarding` are `Disallow` in robots.
- [ ] **Step 2–4:** implement. GTM (`GTM-WJ93JJFV` in the old layout) is **only** added if the owner says yes (see Open Questions); it must load after `cookie-banner` consent.
- [ ] **Step 5: Commit** `feat: sitemap and SEO for public pages`.

### Task 12: Full verification

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm run test && npm run build` all green.
- [ ] **Step 2:** `npm run test:e2e` green.
- [ ] **Step 3:** Manual pass at 375px and 1280px, light and dark, logged-out and logged-in, locales `en`, `hi`, `ur`, `ta` on `/`, `/schemes`, one scheme with a guide, `/insights`, `/sectors/fisheries`, `/disclaimer`: no horizontal overflow, 44px targets, readable contrast.
- [ ] **Step 4:** Confirm `/dashboard` and `/onboarding` still redirect logged-out users to login.
- [ ] **Step 5:** Remove the side worktree: `git -C C:\git_projects\UdyamVeda worktree remove --force <OLD dir>`.

---

## Open Questions for the Owner

1. **Guide data:** the 822 rich guides are static JSON in the old repo (about 8.6 MB). The plan loads them into a new `scheme_guides` table keyed by `myscheme_slug`. If many don't match existing `schemes` slugs, do we also import those as new schemes, or skip them? (Task 7 dry-run will report the count.)
2. **Preview content:** old insights and the fisheries sector page are "preview" pages (noindex, sample items). Ship as preview, or hold until real content exists?
3. **Grievance/contact email** and **GTM**: confirm the email to publish and whether to add GTM with consent gating.
4. **Unmerged branch:** `origin/website-patra` carries ~668 new guide overlay files not on `main`. Plan uses `main` only; say so if you want that branch included.

## Self-Review

- Spec coverage: landing (6), missing routes (9, 10), parity (10), access model (1), explorer move (2), counts from Supabase (3), i18n (5), SEO (11), finish gate and viewport checks (12). Non-goals (app, Patra CSS, waitlist) appear in no task.
- Types: `getLandingStats` (3) is consumed in 6; `getSchemeGuide`/`SchemeGuide` (7) consumed in 8; `IndiaMap`/art components (4) consumed in 6.
- Proportion: tasks list interfaces, tests and assertions, not bodies.
