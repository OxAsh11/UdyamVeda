# Personalization: split founder_type/entity_type + real matching

Date: 2026-12-20
Status: Gate 2 rejected candidate set; design revised 2026-12-20. Awaiting Gate 3 approval of For you UI.

## Domain vocabulary (fixed)
- **beneficiary category** = who the beneficiary is (`founder_type`): `general | woman | sc_st | obc | differently_abled | ex_serviceman` (question seed values). This is a BOOST field, never an exclusion.
- **entity type** = legal business form (`entity_type`): `sole | partnership | llp | pvt_ltd | cooperative | other`. Used by EntityRecommender/Settings; NOT a beneficiary category and NOT a matching field.
- scheme / beneficiary / authority / coverage / benefit_type / status / slug / locale keep AGENTS.md meanings. `t()`/`useTranslations` for all UI strings; never translate scheme DB fields.

## Real `public.schemes` columns (source: migrations + `src/lib/types.ts`)
Identity/content: `id, slug, page_path (generated), name, short_name, summary, description, category, benefit_type, benefit_amount, authority, coverage, state, status, is_rolling, opens_at, closes_at, official_url, apply_url, source_name, tags, is_published, seo_title, seo_description, search_text, created_at, updated_at`.
Verification/provenance: `last_verified_at, last_checked_at, last_changed_at, content_hash, verification_status`.
Structured detail: `who_can_apply text[], benefits text[], how_to_apply text[], documents jsonb, faqs jsonb, funding_details text, selection_process text`.
Notes: no dedicated `state_code` column (state is text + `coverage`); eligibility text is spread across `who_can_apply/description/summary/benefits/funding_details` etc.; official source = `official_url` (fallback `apply_url`); last-verified = `last_verified_at`.

## Decisions (locked, approved)
- `founder_type` keeps beneficiary-category meaning; entity type moves to `businesses.entity_type`. CHECK allows all 6 seed values: `general, woman, sc_st, obc, differently_abled, ex_serviceman`.
- Gate 2 revision (approved by owner): `founder_type` is BOOST-ONLY. It ranks `Suits <beneficiary>` higher but never hides a scheme. Exclusion fields are only structured `sector`, `coverage`, `authority_type`, `state`. All `has_udyam`/`has_gst` candidates are rejected (mention is not a requirement).
- Canonical vocab for `stage`, `employee_count`, `initial_capital`, `state` = `questions` seed values. Normalize (lower/trim; map hyphens/underscores to canonical). Validator rejects out-of-vocab.
- `founder_type` keeps beneficiary-category meaning; entity type moves to `businesses.entity_type`.
- Never invent scheme facts. `scheme_eligibility` rows come only from a scheme's own stored data or its official source text, each with a verbatim evidence quote; nothing inserted without explicit approval of the review file.
- No `scheme_eligibility` row for a field => field does not restrict that scheme. Missing business answer is neutral (never hides a scheme). `coverage=national` matches everyone.
- Matching is read-only, server-side. URL-state filters/pagination (`q,category,status,coverage,benefit_type,authority,page`) remain unchanged/shareable.

## A. Field split (migration 20261220000002_split_entity_type.sql)
- `ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS entity_type text;`
- Idempotent backfill: `UPDATE public.businesses SET entity_type = founder_type, founder_type = null WHERE founder_type IN ('sole','partnership','llp','pvt_ltd','cooperative','other') AND entity_type IS NULL;` (moves only those 6; leaves beneficiary values untouched).
- CHECK `entity_type` in those 6 or null; CHECK `founder_type` in (`general`,`woman`,`sc_st`,`obc`,`differently_abled`) or null. Backfill runs before CHECKs.
- `profiles.founder_type` (from 20261217000000_extend_profiles.sql) is not read/written in src and not in `Profile` type; leave column, note as dead/legacy (no drop).
- Code: add `entity_type` to `Business`; rename constant to `ENTITY_TYPE_VALUES` and add beneficiary `FOUNDER_TYPE_VALUES` (5 values above); Settings writes `entity_type` via existing entity select + EntityRecommender, and writes `founder_type` via new "Which best describes you?" select (values aligned to `questions` seed, via `optionKey`/`t()`); update onboarding save key list is unchanged (it already saves beneficiary `founder_type`); update all readers (`rg founder_type/founderType`).

## B. Grants/RLS (20261220000003_grant_scheme_eligibility.sql)
- `GRANT SELECT ON public.scheme_eligibility TO anon, authenticated;`
- Enable RLS on `questions` and `scheme_eligibility`; public `SELECT` policies (`using (true)` / equivalent) and NO write policies. Service role bypasses RLS.
- Verify `select` as anon+authenticated (paste results). Note: questions already granted in 20261220000001; keep idempotent.

## C. Safe eligibility derivation (20261220000004_seed_scheme_eligibility.sql, idempotent)
- First paste: `select distinct category,count(*) ...` and equivalents for state/coverage/authority (real data, before mapping).
- Explicit sector-alias mapping as DATA with comment (broad match): `business` -> {services, retail, manufacturing, technology, food_beverage, textile, construction, fitness, other, business}; `agriculture` -> {agriculture}. `animal-husbandry/aids-appliances/banking-and-money/apprenticeship/education/financial-assistance/others` kept as own categories (no invented alias) and noted for product decision.
- Add `state` rows only from structured `schemes.state` / existing structured columns (normalized); no guessing from names. Reuse existing coverage/benefit_type/authority_type/category inserts (already idempotent in 20261217000002) only where safe; avoid duplicate/conflicting semantics.

## D. Matcher (`src/lib/matching.ts` pure + one server query in `src/lib/schemes.ts`)
- `matchScheme(business, rows)` -> `{ status: "match"|"partial"|"no_data", matched: string[], unmatched: string[], unchecked: string[], boosts: string[] }`. `boosts` contains `founder_type:<value>` and never affects `unmatched`.
- Exclusion rule per structured field with rows (`sector`, `coverage`, `authority_type`, `state`): business answer must be in allowed set else excluded for that field. Field with no rows = no restriction. Missing business answer = neutral -> `unchecked`. `coverage=national` matches everyone. `founder_type` adds a boost when it matches and creates no exclusion. Normalize `lower(trim())`; treat state format differences (underscore/hyphen) by normalizing to a comparable slug.
- Single indexed query (`(field,value)` index exists) fetching needed rows; server Supabase client only; no per-scheme calls. Reuse/cached alongside existing facet cache pattern where appropriate.
- Tests first (`tests/matching.test.mjs`, node:test style like documents.test.mjs): national matches all; field-with-rows excludes mismatch; no-rows no-restrict; missing answer neutral; alias matches; normalization; backfill predicate moves only 6 entity values; open scheme listing `woman` still matches `general` and ranks lower than for `woman`.

## E. Eligibility extraction (review-gated)
- `docs/eligibility-review/` JSON schema per row: `{scheme_slug, field, value, evidence_quote, evidence_source, confidence, restriction_wording, surrounding_sentence, reviewer_status:"pending"}`. Current emitted field: `founder_type` (boost-only). `has_udyam`/`has_gst` rejected; stage/employee_count/initial_capital not safely extractable from free text; state comes from structured `schemes.state`. Values use question vocabulary; no row if scheme silent.
- Source order: scheme stored fields (`who_can_apply, description, summary, benefits, funding_details, selection_process, how_to_apply`) then official link. Mandatory verbatim quote present in cited source text; otherwise skip. `restriction_wording=true` only when the surrounding sentence contains `only`, `exclusively`, `reserved for`, `limited to`, `restricted to`, or `eligible: ...`; it flags review priority, not an exclusion.
- Read-only parallel subagents per batch (dispatching-parallel-agents) write per-batch JSON. `scripts/validate-eligibility-review.mjs` rejects missing quote / out-of-vocab value / quote not in cited source; test wired into `npm run test`.
- `docs/eligibility-review/SUMMARY.md`: counts by field/confidence, restricted-vs-mentioned counts, 30 random rows with full surrounding sentence, skipped+why. **STOP for review/approval.**
- Only after approval: `scripts/apply-eligibility-review.mjs` generates idempotent SQL migration from `approved` rows only (`on conflict do nothing`), like old `mvp-questions-sql.mjs`; does NOT run against DB.

## F. "For you" UX (tokens + dashboard-* + `t()`)
- Dashboard: "For you" top matches; card shows name, translated "Matches your…" from `matched`, source link, last-verified date; links to `schemes/[slug]`.
- Listing `/`: signed-in cards/list show `Suits <beneficiary>` boosts and structured-match badges; boosts rank within results; URL filters/pagination unchanged. Signed-out unchanged.
- Scheme detail: "Why this matches you / what we couldn't check" panel (matched/unchecked) for signed-in users.
- Completeness prompt: "Answer N more questions to sharpen this list" -> `/onboarding` when key answers missing; never blocks.
- Empty/no-data: clear next action; `no_data` shown as "Open to all we know of" (not a match).
- No new deps. Mobile-first, >=44px targets, no horizontal overflow, WCAG 2.2 AA light/dark. design:ux-copy pass on strings. No hype.

## Risks / notes to confirm
- Question seed founder_type includes `ex_serviceman` (6th) but decision lists 5 beneficiary values; CHECK/backfill will follow the 5-value decision unless you confirm adding ex_serviceman.
- State format mismatch: questions use underscores (`andhra_pradesh`), constants/states use hyphens (`andhra-pradesh`). Matcher/DB will normalize.
- Stage/employee/capital vocab differs between `questions` seed and `constants.ts` (e.g. operating/scaling vs early/growth/established; 1_5 vs 1-5). Personalization mapping must use one canonical vocab (recommend: question vocab stored in DB) and normalize.
- `profiles.founder_type` left in place (dead) to avoid destructive drop.
- Real scheme counts/categories need the Phase C SQL probes (I can compute from repo data only partially; DB query is authoritative).

## Gates
1. Approve this design doc. (now)
2. Approve `docs/eligibility-review/SUMMARY.md` before any eligibility rows are inserted.
3. Approve "For you" UI with 360/768/1280px light+dark screenshots.
