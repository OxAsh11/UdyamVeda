# UdyamVeda — Current State of Onboarding

**As of:** 30 Nov 2026 · **Branch:** `area1-onboarding` · **Source of truth:** `supabase/seed/mvp/{facts,questions,activities,packs}.json` and the migrations generated from them.

---

## 1. Entry and authentication

- New founders sign up at `/signup` with email, confirm through Supabase Auth → `/auth/callback?next=/start?fresh=1`, then land on stage 1.
- Returning founders log in at `/login` and land on `/dashboard`. If nothing is saved, the dashboard shows an inline, non-blocking card linking to `/start`; it never forces a redirect or modal.
- `?fresh=1` / `?reset=1` clears a stale browser draft. `draft.ownerId` is set from `fetchFounder()` so an account's answers are not silently replaced by another device's draft.

## 2. Flow shape

The flow is browser-draft based. `localStorage` holds `{ facts, asked, history, activityItems, lang, ownerId }`; every completed stage is autosaved. Each step calls `POST /api/onboarding/answer`, which returns the next screen, live bucket preview, fact labels and answer words.

**Stages (first result after stage 8):**

| Stage | Name | Questions |
|---|---|---|
| 1 | About you | 12: `q_age`, `q_education`, `q_gender`, `q_category`, `q_minority`, `q_ex_serviceman`, `q_disability`, `q_income`, `q_prior_subsidy`, `q_current_work`, `q_prior_schemes`, `q_prior_when` |
| 2 | What you will do | 1: `q_activity` (NIC-led search/picker) |
| 3 | Where | 3: `q_state`, `q_district`, `q_area` |
| 4 | Your project | 3: `q_stage`, `q_operating_since`, `q_project_kind` |
| 5 | Size and money | 4: `q_project_cost`, `q_turnover`, `q_workers`, `q_investment_pm` |
| 6 | Your money | 2: `q_own_money`, `q_needs_loan` |
| 7 | Where it happens | 3: `q_premises`, `q_premises_owner`, `q_land_pond` |
| 8 | What you have | 9: `q_entity`, `q_have`, `q_fssai`, `q_owners_count`, `q_women_share`, `q_scst_share`, `q_family_govt`, `q_family_schemes`, `q_loan_overdue` |
| 9 | Details of your work | 17 pack follow-ups, one at a time |

Stages 1–8 run as whole screens. Stage 9 asks at most `MAX_REFINE_QUESTIONS = 7` questions, chosen by how many unsettled schemes each settles; it stops when nothing is decided. A follow-up is revealed on the same screen only when a question actually shown there asks for its trigger field. This prevents a chained gate from re-opening a finished stage forever.

Every stage has **Skip for later**. Skipping saves whatever was answered and goes to `/dashboard`; the dashboard then shows a soft prompt to continue.

## 3. Question and fact seed

- **54 questions**, each with `id`, `stage`, `sort`, `kind`, `en/hi/mr`, `help_*`, `why_*`, `facts[]`, `can_skip`, `needs_owner_review`, `options_source`, `depends_on`.
- **91 facts**; dimensions: activity 19, place 8, enterprise 25, money 11, person 16, intent 2, ownership 3, family 2, production 5. `asked_in`: 86 onboarding, 5 after-results.
- **7 packs**: food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite, artisan.
- **178 activities**, including NIC 2008 division fallbacks. The activity search never offers hardcoded activity shortcuts.
- Question kinds: `activity_search`, `single`, `multi`, `multi_enum`, `number`, `band`, `yes_no`, `date`, `text`.
- Only `q_activity` and `q_state` cannot be skipped.
- `q_have` writes several boolean/document facts at once; an unticked item is stored as `dont_know`, not `false`.

**Gate mechanics (`next-screen.ts`):**
- `founderPacks()` derives packs from selected activities; `factFits()` hides pack-gated facts.
- `screenQuestion()` applies `depends_on` rule trees plus pack gating.
- `q_premises_owner` opens only for `premises_type ∈ {home, rented_shop, own_shop, farm_land, pond_water}`.
- `q_land_pond` relies on `land_or_pond_status.packs = [livestock_fisheries, agri]`.
- `q_artisan_trade` relies on `artisan_trade.packs = [artisan]`.
- `q_area` is neutral: the prompt is “Area classification”; district-derived rural/urban value is shown as an auto-derived chip with a manual correction only when the government classification is wrong. No “village or town” question remains.

## 4. NIC activity selection

`NicPicker` presents Section → Division → Group → Class → Sub-class on one screen, plus manual NIC entry. It loads the hierarchy and curated NIC mappings from `GET /api/nic` rather than relying on the public activity list.

`resolveNicActivity()` prefers exact sub-class → class → division fallback → generic `nic_XX`. Class `6209` and sub-class `62099` are curated to `it_software_services`; `62090` is not treated as a valid sub-class. Eighteen previously missing `nic_XX` division fallbacks were added.

## 5. Results placement

- The first result appears after stage 8. `/start/results` keeps the best route, save card, completion nudge, refinement questions and answer changes.
- Buckets A/B/C/D are now rendered only in the signed-in product at `/dashboard` via `src/components/founder/ResultsBuckets.tsx`. Public onboarding points to the dashboard for the full list rather than showing bucket cards itself.
- Dashboard soft prompts remain inline: no-answers card → `/start`; saved-answers card → `/start/results`; `counts.B > 0` amber card → `/start/complete`.

## 6. Persistence

- **Anonymous:** `src/lib/start/draft.ts` (localStorage, in-memory fallback, 7-day retention).
- **Signed-in:** `GET/PUT /api/founder/facts` reads/writes `business_facts`, one row per `(business_id, fact_key)`. Person/family facts use `scope='person'`; business facts use `scope='business'`.
- `src/lib/businesses/fact-columns.ts` keeps compatibility with an older remote schema where `scope` / `answered_at` may be absent. Founder PUT omits columns that do not exist remotely.
- Consent is recorded before sensitive facts are stored; without consent they are used for the session result only.

## 7. Generated SQL

- `scripts/mvp-questions-sql.mjs` generated `supabase/migrations/20261130400000_questions_seed_v6.sql` (54 questions).
- `scripts/mvp-foundation-sql.mjs` generated `supabase/migrations/20261130410000_mvp_foundation_seed_v2.sql` (7 packs, 178 activities, 91 facts).
- Both were regenerated from the current seed and byte-compared against a fresh generation. Do not hand-edit generated migrations.
- Two supporting migrations were added by hand because the generated seeds assume schema changes they do not own:
  - `20261101120000_fact_dictionary_v5_answers.sql` migrates old answer rows, retires `fpo_member`, and adds the active-fact dimension/asked-in constraints. Its data-only steps were applied through PostgREST; the two `ALTER TABLE ... ADD CONSTRAINT` statements still need SQL-editor access.
  - `20261130405000_questions_answer_kind_multi_enum.sql` extends `questions_answer_kind_check` with `multi_enum`.

## 8. Verification

- `npm run typecheck` — pass.
- `npm test -- --run` — **1,200/1,200 pass** across 57 files, including the new NIC resolution test.
- `npm run build:next` — pass.
- Browser check: `/start?fresh=1` showed `STEP 1 OF 8 · ABOUT YOU`, `q_age` first, both help and why paragraphs, and Skip for later. Stage 3 showed the neutral “Area classification” copy, derived “Rural” value, and no console errors. `GET /api/nic` returned 21 sections and 178 mappings. NIC lookup `62099` resolved to `it_software_services`.
- Signed-in `Next` autosave check: choosing Maharashtra on stage 3 and pressing Next persisted `state: "maharashtra"` and the district/area non-answers through `GET /api/founder/facts`. All verification facts and the temporary account were removed afterwards.

## 9. Remote database state

Applied through the Supabase SQL Editor:

- `20261101100000_fact_dictionary_v5_schema.sql`
- `20261101130000_question_bank_v2_schema.sql`
- `20261101170000_founder_fact_provenance.sql`
- `20261130400000_questions_seed_v6.sql`
- `20261130405000_questions_answer_kind_multi_enum.sql`
- `20261130410000_mvp_foundation_seed_v2.sql`

Verified remotely: **54 questions**, `q_age.ask_stage = 1`, `q_prior_schemes.answer_kind = 'multi_enum'`, **178 activities**, **91 active fact definitions**, `questions.why_en`, and `business_facts.scope` / `answered_at`. The data migration from `20261101120000_fact_dictionary_v5_answers.sql` was applied through PostgREST (10 copied answers; `fpo_member` deactivated).

**Remaining gap:** the two `ALTER TABLE ... ADD CONSTRAINT` statements at the end of `20261101120000_fact_dictionary_v5_answers.sql` have not been applied because browser access dropped. Re-run that migration in the SQL editor to add `fact_definitions_active_has_dimension` and `fact_definitions_active_has_asked_in`.

M2 reference data (districts, flags, ODOP, category options, place classification) remains incomplete in `supabase/seed/mvp/reference.json`.

## 10. Fundamental vs sector-detail restructure (2026-12-09, pending remote apply)

- Stages 1–8 are fundamentals only (incl. new Stage 3 `q_permanent_resident` → `permanent_resident_of_state`). Stage 9 details are activity/state/entity-gated and, on `/start/complete`, shown only when a live scheme waits on the fact (`decidingFactKeys`).
- Removed `q_sells_online` / `q_sells_interstate` (GST advice, not grant eligibility); `q_exports` fact pack-gated to manufacturing/food/agri.
- Progress % now divides by applicable Stage 1–8 facts (`coreFactKeys` from the answer API), not all 91 dictionary facts.
- Signed-in Stage 8 completion and complete-onboarding save land on `/dashboard/schemes`.
- Generated, not yet applied remotely: `20261209140000_questions_seed_v7.sql` (53 questions), `20261209141000_mvp_foundation_seed_v3.sql` (exports packs). Apply both in the Supabase SQL Editor.
- Recovery note: `questions.json`/`facts.json` working-tree versions were rebuilt from `20261130400000_questions_seed_v6.sql` + `20261130410000_mvp_foundation_seed_v2.sql` (diff-verified) after a checkout reverted them to the committed 40-question state.
