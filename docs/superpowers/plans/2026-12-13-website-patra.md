# Patra public website restyle — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (owner asked to implement directly; no subagents). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Ship the Patra look on the public site: new shell, rebuilt home, scheme-guide and article templates with pictures and highlights, and a colour/type re-skin of every other `SiteShell` page.

**Architecture:** Plain-data tables (category colours, state grid) in `src/lib/marketing/patra.ts` with unit tests; small server components for pictures in `src/components/marketing/patra/`; one stylesheet `src/app/patra.css` with `pt-*` classes plus `vv-*` overrides. No client JavaScript added.

**Tech Stack:** Next.js 16.2 App Router, React server components, `next/font/google`, vitest 4.

**Spec:** `docs/superpowers/specs/2026-12-13-website-patra-design.md`

## Global Constraints

- Colours: paper `#FBF8F1`, ink `#1D1B17`, muted `#5E5848`, hairline `#DDD6C8`, panel `#F1EBDD`, neel `#2B3A8F` (links/buttons only), haldi `#F7D774`, keyword underline `#D9A93A`.
- Meaning colours only for status: green `#2E7D46`, amber `#C98500`/text `#7A4B00`, grey `#8A8577`, red `#B3261E`.
- Category colours: river `#2D6F94` (tech, registration), terracotta `#A8432A` (loans, incubation), plum `#74406A` (subsidies, grants), earth `#8A5A3C` (market, tax), peacock `#1F6E73` (skills).
- Sizes: home h1 40px, scheme/article h1 36px, h2 22–24px, intro 18px, reading 17px/1.65, labels 13.5–15px; phone titles ~28–30px.
- Fonts: Source Serif 4, IBM Plex Sans, Noto Serif Devanagari via `next/font/google`, applied only under `.vv-site`.
- No invented numbers; charts only from the editor-entered `chart` field; no Hindi link; waitlist is the main call to action.
- SEO unchanged: same URLs, metadata, JSON-LD, one `h1` per page.

## Review Focus

- A guide whose `scopeLabel` has no grid square → map must still render; test asserts every catalogue scope has a square.
- A guide whose `categoryKey` is unknown → falls back to a neutral drawing and river colour, never throws; test it.
- A guide with zero `steps` or one step → steps diagram renders nothing or a single node without breaking; test it.
- A chart with a zero/negative/NaN bar → rejected by the validator; test it.
- Long titles and long state names on phones → wrap, no horizontal scroll; checked by eye at 390px.

---

### Task 1: Data tables (category colours, state grid, chart validation)

**Files:** Create `src/lib/marketing/patra.ts`, Test `src/lib/marketing/__tests__/patra.test.ts`

**Interfaces — Produces:**
- `type CategoryArtKey = 'tech'|'loans'|'subsidy'|'market'|'skills'|'reg'|'grant'|'incub'|'tax'`
- `categoryArt(categoryKey: string): { key: CategoryArtKey; color: string; tint: string }` — maps guide `categoryKey` (`technology_enterprise_support`, `loan_credit`, `subsidy_incentive`, `market_access`, `skills_training`, `registration_compliance`, `grant`, `incubation_mentoring`, `tax_benefit` — confirm real keys from `ALL_GUIDES`) ; unknown → `{key:'reg', color:'#2D6F94', tint:'#E3EEF4'}`.
- `STATE_GRID: { code: string; label: string; col: number; row: number }[]` (8 cols × 7 rows, labels matching `scopeLabel` spelling).
- `scopeCounts(guides: {scopeLabel:string}[]): Map<string, number>`
- `type GuideChart = { caption: string; unit: string; bars: { label: string; value: number }[] }`; `isValidChart(c: GuideChart): boolean`.

- [ ] Write tests: every distinct `ALL_GUIDES` `scopeLabel` except `India` exists in `STATE_GRID`; no two squares share col/row; every distinct `categoryKey` maps to a non-fallback key; unknown key returns fallback; `isValidChart` false for empty bars, value `0`, `-1`, `NaN`, empty unit.
- [ ] Run `npx vitest run src/lib/marketing/__tests__/patra.test.ts` → FAIL.
- [ ] Implement; rerun → PASS. Commit.

### Task 2: Fonts, stylesheet, shell

**Files:** Modify `src/app/layout.tsx`, `src/components/marketing/site-shell.tsx`; Create `src/app/patra.css`; copy `brand/udyamveda-logo/svg/udyamveda-logo-horizontal.svg` to `public/brand/udyamveda-logo-horizontal.svg`.

- [ ] Fonts as CSS variables `--pt-serif`, `--pt-sans`, `--pt-deva` on `<html>`.
- [ ] `patra.css`: tokens, `.pt-*` shell/typography/highlight classes, and `vv-*` overrides (paper background, ink text, serif headings at medium sizes, neel buttons/links, hairline cards without heavy shadows/radii).
- [ ] `SiteShell`: strip (date + `ALL_GUIDES.length` guides + state count + waitlist), masthead (logo `<img>` + GET search form to `/schemes?q=`), one-line nav (Schemes, By state `/schemes`, By category `/categories`, Guides & blogs `/blogs`, News `/news`, Government portals `/government`, How we check `/methodology`, About `/about`), footer with existing links. Keep exports `BrandMark`, `SectionEyebrow`, `ResourceTypeIcon`.
- [ ] Verify the `/schemes` page reads `q` (check its searchParams); if not, point search at whatever param it reads.
- [ ] `npm run typecheck` passes. Commit.

### Task 3: Picture and highlight components

**Files:** Create in `src/components/marketing/patra/`: `category-art.tsx` (`CategoryArt({categoryKey, size})`), `state-tile-map.tsx` (`StateTileMap({counts, size:'large'|'mini', highlight?: string|'all'})`), `steps-diagram.tsx` (`StepsDiagram({steps: {title:string}[]})`), `bar-chart.tsx` (`BarChart({chart: GuideChart, color})`, returns null if `!isValidChart`), `mark.tsx` (`Mark`, `Keyword`), `numbered-heading.tsx` (`NumberedHeading({n, color, id, children})`).

- [ ] Test `src/components/marketing/patra/__tests__/patra-components.test.tsx` with `renderToStaticMarkup`: StepsDiagram with 0 steps renders empty string; BarChart with invalid chart renders empty; StateTileMap mini with `highlight='Gujarat'` marks exactly one lit square; CategoryArt unknown key renders an svg.
- [ ] Implement; tests PASS. Commit.

### Task 4: Home page

**Files:** Modify `src/app/page.tsx`.

- [ ] Hero (40px headline with `Mark`, intro with `Keyword`, `WaitlistLink`, "browse all N guides" → `/schemes`, three quick links to `/categories/<slug>`), state map from `scopeCounts(ALL_GUIDES)` with legend; by category (counts from `ALL_GUIDES`, `CategoryArt`, links `/categories/${categorySlug(key)}`); featured guides from `PILOT_GUIDES` (lead = iDEX with its chart); guides & blogs from `BLOGS` (cover slot fallback = drawing on tint); "How we check".
- [ ] Typecheck. Commit.

### Task 5: Scheme guide template

**Files:** Modify `src/components/marketing/enriched-guide-article.tsx`, `src/lib/enriched/pilot-guides.ts` (add optional `chart?: GuideChart` to `EnrichedGuide`; fill iDEX: caption "A ₹1.5 crore project, paid in five parts", unit "₹ lakh", bars 15/30/45/45/15 labelled Part 1–5).

- [ ] Rebuild layout per spec (header, At a glance from `keyFacts`, numbered sections 1–8, side column with mini map, sources, evidence, waitlist). Keep JSON-LD, notices, self-check, cautions, fees, windows, after-apply, FAQs, compare, related.
- [ ] Typecheck + existing guide tests pass. Commit.

### Task 6: Article template

**Files:** Modify `src/app/resources/[slug]/page.tsx`; add optional `image?: {src:string; alt:string; credit:string}` and `categoryKey?: string` to `Resource` in `src/lib/marketing/resources.ts` (no images filled yet).

- [ ] Reading column per spec; fallback picture = `CategoryArt` on tint; Keep reading with drawings. Typecheck. Commit.

### Task 7: Verify

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass.
- [ ] `npm run dev`; check home, iDEX guide, a Gujarat guide, a verification-due guide, an article, `/schemes`, `/categories`, `/privacy` at 1440px and 390px. Fix overflow. Commit.
