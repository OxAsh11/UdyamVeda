# Udyam Veda — Area 1: Onboarding and Founder Profile (PRD v2)

| | |
|---|---|
| **Version** | 2.0, 1 November 2026 |
| **Owner** | Ashish Mishra |
| **Replaces** | Section 7 (Onboarding) of `docs/product/udyamveda-mvp-prd-v1.md` |
| **Repo state reviewed** | `OxAsh11/UdyamVeda` at commit `5f8758b` (1 Nov 2026) |
| **Next areas that consume this** | Area 2 Eligibility and results · Area 3 My path (registrations, readiness, documents) · Area 4 Services · Area 5 Market linkage |

---

## 0. How to use this document with Claude Code

This PRD is split into **10 modules in 6 layers**. Build one module per Claude Code session.

For each session, paste only:

1. **Section 0** (this page),
2. **Section 3** (design principles, the rules every module follows),
3. **the module's own section** from Section 5, and
4. any **Section 6/7/8 tables** that the module names.

Every module section lists: status, what it depends on, files to read first, what to build, the output contract, acceptance tests, and what not to touch. Claude Code should not explore the repo beyond the "Files to read first" list unless a test fails.

**Repo rules that apply to every module** (from the repo's own `AGENTS.md` and plans):

- Next.js 16.2 has breaking changes. Read the relevant guide in `node_modules/next/dist/docs/` before writing routes or pages.
- Write failing tests first (Vitest), then implement.
- Do not rewrite `buildResults`, `cleanFacts`, `loadEngineCatalog` or `rules.ts`. Extend them.
- Facts and questions live in `supabase/seed/mvp/facts.json` and `questions.json`. Migrations are generated from them by scripts; never hand-edit generated SQL.
- Never ask for an ID number (Aadhaar, PAN, bank account, caste certificate number).
- Do not deploy unless the owner says "deploy".

---

## 1. What onboarding is for

Onboarding turns **a person and their business** into a **verified set of facts**. Every later part of the product reads those facts:

```mermaid
flowchart LR
    A[Founder answers] --> B[Raw facts]
    B --> C[Derived facts<br/>scheme-specific classifications]
    C --> D[Area 2: Eligibility<br/>schemes, grants, credit-linked subsidies]
    C --> E[Area 3: My path<br/>registrations, readiness, documents]
    C --> F[Area 4: Services<br/>assisted filing, concierge]
    C --> G[Area 5: Market linkage<br/>where to sell]
```

**The core problem.** Every scheme has its own qualification rules, and the same scheme behaves differently for different people:

- A general-category man in an urban area gets 15% subsidy under PMEGP; a woman, SC/ST/OBC or minority founder in a rural area gets 35%, and puts in 5% of her own money instead of 10%.
- CMEGP (Maharashtra) gives the special rate to SC, ST, women, ex-servicemen and differently abled founders, but **not** to OBC or minority founders. PMEGP does include them.
- PMEGP also gives the special rate by **place**: North-East, aspirational districts, hill and border areas. A general-category man can qualify because of his district.
- PM Vishwakarma excludes government employees **and their family members**, and allows one registration per family.
- Stand-Up India is only for SC/ST and/or women, and for a company it looks at **who owns 51%**, not who fills the form.

So onboarding must capture the founder's own situation, how the business is owned, where it is, what it does, its size and money, and family-level constraints. It must do that in as few questions as possible, in plain words, without asking for anything it does not use.

**Who it is for:** a person who has started, or is starting, a business and wants to know which grants, schemes, credit-linked subsidies and registrations apply to them. It is not a welfare-eligibility quiz like myScheme. myScheme asks about student status, employment, BPL and occupation lists, but nothing about the business.

---

## 2. India's diversity, as a data model

Seven dimensions. Each fact belongs to exactly one dimension, so person facts and business facts never get mixed up.

| # | Dimension | What it captures | Why schemes care (examples) |
|---|---|---|---|
| D1 | **Person** (the applicant) | Age, gender, social category, minority, disability, ex-serviceman, education, current work, permanent residence, family income | Age bands (CMEGP 18+, owner decision 1 Nov 2026; CM-YUVA 21–40; Bihar MUY 18–50), category rates (PMEGP, CMEGP, PMMSY 40% vs 60%), education floors (PMEGP class 8 above ₹10 lakh manufacturing / ₹5 lakh service; Bihar MUY 10+2), state residence (Bihar MUY, CMEGP) |
| D2 | **Family** | Family member in government service; spouse or family member already took a scheme | PM Vishwakarma excludes government employees and family; PMEGP and CMEGP allow one person per family (self and spouse) |
| D3 | **Ownership** (only when more than one owner) | Share owned by women; share owned by SC/ST; who controls | Stand-Up India needs 51% and control with SC/ST or women; procurement sub-targets for SC/ST-owned and women-owned MSEs |
| D4 | **Place** | State, district, block/town, village or town, special-area flags (aspirational, North-East, hill, border, coastal), district's ODOP product | Rural vs urban rates (each scheme defines "rural" its own way), PMEGP area-based special category, state schemes, UP ODOP |
| D5 | **Activity** | What the business does → activity id → NIC code → pack; nature (manufacturing, service, trading, agri-allied); pack details (birds, pond area, trade) | Scheme sector limits, trading usually excluded from subsidies, NLM unit thresholds, PM Vishwakarma's 18 trades |
| D6 | **Enterprise** | Stage, new unit vs expansion, entity form, start/incorporation date, turnover, investment in machinery, workers, registrations held | New-unit-only schemes (PMEGP, Stand-Up greenfield), MSME class, startup age limits, Udyam/DPIIT prerequisites |
| D7 | **Money and credit** | Project cost, own money, loan need, existing loans, overdue/default status, prior subsidies | Project caps, own-contribution rules, "not a defaulter" (Stand-Up India), no repeat subsidy (PMEGP) |

Two further dimensions are collected **after** the first result, not during onboarding:

| # | Dimension | What it captures | Used by |
|---|---|---|---|
| D8 | **Intent** | What help the founder wants first (money, loan, registrations, buyers) | Ordering results, Area 4 services |
| D9 | **Production** (producing businesses only) | Monthly volume, season, delivery distance, collective membership, certifications | Area 5 market linkage |

---

## 3. Design principles (every module follows these)

1. **Ask raw facts, derive classifications.** Never ask "Are you special category?" or "Is your area rural?". Ask the gender, category, district and village/town; the system works out each scheme's own classification (Module M3). One answer serves every scheme.
2. **Every question must earn its place.** A question exists only if a rule, a benefit rate, a roadmap/readiness item, or a named downstream area reads its fact. A test enforces this (exists today; keep it).
3. **Person, family, ownership and business are separate.** A woman applicant does not make a partnership "women-owned"; ownership share decides that.
4. **Ask what decides the most, first.** Core screens come in a fixed order; after the first result, refinement asks the question that settles the most records (exists today: `next-screen.ts`).
5. **Show only what applies.** `depends_on` and pack gating hide irrelevant questions (no goat questions for a tailor).
6. **Sensitive questions come late, with a reason, and can be declined.** Category, disability, minority, income and family questions are asked at the "About you" stage, each with one line on what it changes, and a "prefer not to say" option.
7. **"Don't know" is a valid answer.** It never blocks results; it turns into a task ("Check your land record").
8. **State-specific answers come from reference data.** Category lists, residence rules and special areas differ by state; options load from Module M2, not hard-coded copy.
9. **Plain words, three languages.** English, Hindi and Marathi. One idea per question, examples in the founder's words, icons for activities.
10. **Never store ID numbers.** We store "has PAN: yes", never the PAN.
11. **Answers can change; results follow.** Editing any answer recomputes results. Facts that go stale (age, turnover, business age) are re-checked every year.
12. **Facts are versioned.** When a question or option list changes, old answers are converted or re-asked, never silently misread.

---

## 4. Module map and build order

```mermaid
flowchart TB
    subgraph L0[Layer 0: Data foundation]
      M1[M1 Fact dictionary v5]
      M2[M2 Reference data<br/>geography, categories, special areas]
    end
    subgraph L1[Layer 1: Logic]
      M3[M3 Derived facts engine]
      M4[M4 Question bank v2]
    end
    subgraph L2[Layer 2: Flow]
      M5[M5 Flow orchestration]
    end
    subgraph L3[Layer 3: Experience]
      M6[M6 Screens and copy]
      M7[M7 Consent and privacy]
    end
    subgraph L4[Layer 4: Profile]
      M8[M8 Founder profile and persistence]
    end
    subgraph L5[Layer 5: Handoffs]
      M9[M9 Output contracts to Areas 2-5]
    end
    M10[M10 Coverage, personas and analytics<br/>runs across all layers]
    M1 --> M3
    M2 --> M3
    M1 --> M4
    M2 --> M4
    M3 --> M5
    M4 --> M5
    M5 --> M6
    M5 --> M7
    M6 --> M8
    M7 --> M8
    M8 --> M9
    M10 -.tests.-> M3
    M10 -.tests.-> M5
    M10 -.tests.-> M9
```

| Module | Layer | Status today | Size | Build order |
|---|---|---|---|---|
| M1 Fact dictionary v5 | 0 | **Partial**: 70 facts in `facts.json` | S | 1 |
| M2 Reference data | 0 | **Partial**: states only; district is free text | M | 1 (parallel with M1) |
| M3 Derived facts engine | 1 | **Partial**: ~40 derivations in `fact-mapping.ts` | M | 2 |
| M4 Question bank v2 | 1 | **Partial**: 40 questions in `questions.json` | M | 3 |
| M5 Flow orchestration | 2 | **Exists**: `next-screen.ts`, 9 stages + refinement | S (extend) | 4 |
| M6 Screens and copy | 3 | **Exists**: `StartFlow`, `QuestionField`, `ActivityPicker` | M | 5 |
| M7 Consent and privacy | 3 | **Partial**: `consent_records` table; delete planned | S | 5 |
| M8 Founder profile and persistence | 4 | **Partial**: `founder-facts.ts`, `/api/founder/facts`, About me planned | M | 6 |
| M9 Output contracts | 5 | **Partial**: engine reads facts; no contract for Areas 3–5 | S | 7 |
| M10 Coverage, personas, analytics | all | **Partial**: question-coverage and flow-simulation tests | M | alongside each module |

S = one session, M = two to three sessions.

---

## 5. Modules

### M1 — Fact dictionary v5

**Status:** Partial. `supabase/seed/mvp/facts.json` has 70 facts with type, stage, fixable, sensitive and three-language labels.

**Depends on:** nothing.

**Files to read first:** `supabase/seed/mvp/facts.json`, `src/lib/opportunities/fact-mapping.ts` (top 150 lines), `supabase/seed/mvp/rule-field-map.json` (sample only), the facts generator script that `facts.json` feeds (search `scripts/` for `facts.json`).

**What to build:**

1. Add a `dimension` field to every fact: `person`, `family`, `ownership`, `place`, `activity`, `enterprise`, `money`, `intent`, `production`.
2. Add the new facts in Table 6.1 (marked NEW) with labels in all three languages.
3. Change the facts marked CHANGED in Table 6.1 (new options; migration of old values described in the table).
4. Add `refresh_after_days` to facts that go stale (`applicant_age_years` 365, `annual_turnover_band` 365, `workers_count` 180, `existing_loan_overdue` 90).
5. Add `asked_in`: `onboarding`, `after_results`, or `derived_only`.
6. Regenerate the seed migration with the existing script.

**Output contract:** every fact has `key, type, dimension, stage, fixable, sensitive, asked_in, refresh_after_days?, values?, en, hi, mr`.

**Acceptance tests:**

- Every fact has a valid `dimension` and `asked_in`.
- Every enum option has three non-empty labels.
- No fact key or option can hold an ID number (keys/labels must not contain `aadhaar_number`, `pan_number`, `account_number`, `certificate_number`).
- Old values of CHANGED facts map to new values without loss (unit test per migration in Table 6.1).
- Existing engine tests still pass.

**Do not touch:** rule trees, catalog records, UI.

---

### M2 — Reference data (geography, categories, special areas)

**Status:** Partial. `facts.json` has the 36 states/UTs. District is free text, so special areas, ODOP and local offices cannot be derived.

**Depends on:** nothing (parallel with M1).

**Files to read first:** `supabase/seed/mvp/facts.json` (states block), `src/lib/start/types.ts`, `src/lib/start/load-bundle.ts`.

**What to build (as seed JSON + generated tables, read through the existing bundle loader):**

| Dataset | Fields | MVP coverage | Source to use (verify before seeding) |
|---|---|---|---|
| `districts` | state, district code, names en/hi/mr | All districts of Maharashtra, Uttar Pradesh, Bihar (+ Jharkhand and Delhi, which already have Shop Act records) | Local Government Directory (LGD) codes |
| `district_flags` | district code → `aspirational`, `north_east`, `hill`, `border`, `coastal` | MVP states | NITI Aayog aspirational districts list; state/central notifications for hill and border areas |
| `district_odop` | district code → ODOP product(s) | Uttar Pradesh (all districts); other MVP states if a state list exists | odopup.in; DPIIT ODOP list |
| `pincode_map` (optional) | pincode → district, block | MVP states | India Post pincode directory |
| `place_classification_rules` | scheme or default → how to decide rural vs urban | PMEGP, CMEGP, default | Scheme guidelines (store quote + URL like `benefit_rates`) |
| `category_options_by_state` | state → category options with codes and local labels | Central list + MH, UP, Bihar | State backward-class lists; see Table 6.3 |
| `minority_communities` | the six notified communities | National | Ministry of Minority Affairs |
| `artisan_trades` | already in `artisan_trade` options (18 PM Vishwakarma trades + other) | Done | — |

Each row stores `source_url`, `quote` or `source_note`, and `checked_on`, the same as catalog records.

**Output contract:** `getDistricts(state)`, `getDistrictFlags(districtCode)`, `getOdop(districtCode)`, `getCategoryOptions(state)`, `classifyPlace(place, schemeKey)` exposed from one module (e.g. `src/lib/reference/`), all pure and cached through the bundle loader.

**Acceptance tests:**

- Every MVP state returns its full district list; codes are unique.
- Category options for Bihar include EBC (Annexure I) and BC (Annexure II) as separate options; Maharashtra includes its state-specific groups (Table 6.3); every state includes General, EWS, OBC, SC, ST and "prefer not to say".
- `classifyPlace` returns `unknown` (never a guess) when the place cannot be classified.
- No dataset row is missing `source_url` and `checked_on`.

**Do not touch:** questions, flow, UI. (M4 and M6 consume this.)

---

### M3 — Derived facts engine

**Status:** Partial. `src/lib/opportunities/fact-mapping.ts` has named derivations (`DERIVATIONS`) such as `enterprise_size_by_turnover`, `is_new_unit`, `is_sc_st`, `sc_st_ownership_percent` (sole proprietors only).

**Depends on:** M1, M2.

**Files to read first:** `src/lib/opportunities/fact-mapping.ts`, `src/lib/opportunities/engine/facts.ts`, `src/lib/opportunities/engine/__tests__/rules-and-mapping.test.ts`.

**What to build:** the derivations in Table 7, each a pure function of facts + reference data + `now`. Rules and benefit rates then read the derived key instead of re-encoding the logic inside every rule tree.

Key rules for derivations:

- **Unknown stays unknown.** If any required input is missing or "prefer not", return `undefined`, never `false`.
- **Scheme-specific keys.** Use one derived key per scheme where definitions differ (`special_category_pmegp`, `special_category_cmegp`), never one shared "special category".
- **Explainable.** Each derivation also returns the inputs it used, so the result page can say "You get the special rate because you are a woman" or "because your district is an aspirational district".
- **Fix the known gaps:**
  - `is_new_unit` today treats every running business as not-new. Use the new `project_kind` fact (new unit / expansion / modernisation) when present.
  - `sc_st_ownership_percent` and a new `women_ownership_percent` must use the ownership facts for partnerships and companies, not return unknown.
  - `enterprise_size` must use investment and turnover together once `investment_plant_machinery_band` is known (MSME limits from 1 April 2025: micro ≤ ₹2.5 crore investment and ≤ ₹10 crore turnover; small ≤ ₹25 crore and ≤ ₹100 crore; medium ≤ ₹125 crore and ≤ ₹500 crore).

**Output contract:** `deriveFacts(raw, reference, now) → { values: Record<string, unknown>, because: Record<string, string[]> }`.

**Acceptance tests:**

- Every derivation in Table 7 has tests for: all inputs known; one input "prefer not"; one input missing.
- Persona suite (Section 8): each persona's derived values match the expected column.
- Boundary tests: a founder aged 18 is within CMEGP's age limit (18+, no upper limit); a founder aged 17 is not.
- `special_category_cmegp` is false for an OBC man and true for a woman of any category.
- `special_category_pmegp` is true for a general-category man in an aspirational district.

**Do not touch:** rule trees in the catalog (a separate M10 task moves rules onto derived keys, with owner approval, because the repo requires owner approval for rule corrections).

---

### M4 — Question bank v2

**Status:** Partial. `supabase/seed/mvp/questions.json` has 40 questions across 9 stages in three languages.

**Depends on:** M1, M2.

**Files to read first:** `supabase/seed/mvp/questions.json`, `src/lib/start/types.ts`, `src/lib/start/__tests__/questions-seed.test.ts`, the questions migration generator (`scripts/mvp-questions-sql.mjs`).

**What to build:** apply Table 6.2. For each question it gives the id, final English wording, Hindi wording for new questions, answer type, facts written, the gate (`depends_on`), the stage, and why it exists. Marathi wording is drafted by Claude Code and marked `needs_owner_review: true` until the owner approves it.

Also add to every question:

- `why_en/hi/mr`: one line shown under the question ("This decides whether you get 25% or 35% subsidy").
- `options_source`: `static` or a reference dataset name (`districts`, `category_options_by_state`).
- `can_skip`: true for every question except activity and state.

**Output contract:** the existing `FlowQuestion` type extended with `why`, `optionsSource`, `canSkip`, `needsOwnerReview`.

**Acceptance tests:**

- The existing coverage tests still pass: every fact read by a tagged rule has a question or a derivation, and every question's fact is read by something.
- Every sensitive question is in the "About you" stage and has a `why` in three languages.
- No question asks for an ID number.
- `q_category` options change with the state (Bihar shows EBC and BC; Maharashtra shows its state groups).

**Do not touch:** flow logic (M5) and UI (M6).

---

### M5 — Flow orchestration

**Status:** Exists. `src/lib/start/next-screen.ts` runs core stages in order, then refines one question at a time by how many records it decides. `src/app/api/onboarding/answer/route.ts` serves it.

**Depends on:** M3, M4.

**Files to read first:** `src/lib/start/next-screen.ts`, `src/lib/start/screen.ts`, `src/lib/start/__tests__/flow-simulation.test.ts`, `src/app/api/onboarding/answer/route.ts`.

**What to build (extensions only):**

1. **New stage order** (Table 6.2 "Stage" column): 1 Activity → 2 Place → 3 Stage and project → 4 Size and money → 5 Premises → 6 Ownership and registrations → 7 About you → 8 Family and history → 9 Pack follow-ups (refinement). The first result is shown after stage 6. Stages 7–9 run as refinement, so a founder who stops early still gets a result.
2. **Ownership branch:** when `entity_type` is partnership, LLP, private limited, OPC, cooperative or FPO, insert `q_women_share` and `q_scst_share`; for a proprietorship, derive ownership from the person.
3. **Place branch:** if a pincode or district + village/town is given, derive `area_type`; only ask "Is it a village or a town?" when the derivation returns unknown.
4. **Helper mode:** if `filled_by` is "someone else", switch pronouns in the copy ("their business") and skip nothing.
5. **Re-entry:** when a returning founder has stale facts (`refresh_after_days` passed), ask those first, at most 3 per visit.
6. **Count gating:** "decides N records" counts derived facts too. A question whose fact feeds a derivation that decides a record counts as deciding it.

**Acceptance tests:**

- All Section 8 personas reach a first result in at most 6 core screens and never see a repeated or irrelevant question.
- A proprietorship never sees ownership-share questions; a partnership always does.
- A founder whose pincode resolves to a village is not asked "village or town".
- Answering "don't know" to everything still reaches `done`.
- Refinement asks at most 7 questions and stops when nothing is decided.

**Do not touch:** the engine (`buildResults`), the UI.

---

### M6 — Screens and copy

**Status:** Exists. `src/components/start/StartFlow.tsx`, `QuestionField.tsx`, `ActivityPicker.tsx`, `LanguageSwitch.tsx`, `ResultsView.tsx`; `/start` route. The redesign spec (`docs/superpowers/specs/2026-10-31-founder-product-redesign-design.md`) defines colours, verdict words and the one-question-at-a-time screen.

**Depends on:** M5.

**Files to read first:** the redesign spec Sections 3 and 4.3, `StartFlow.tsx`, `QuestionField.tsx`, `src/lib/start/i18n.ts`.

**What to build:**

- **Why line** under each question (from M4 `why`).
- **"Prefer not to say"** as a quiet text button on sensitive questions; **"I don't know"** on every skippable question.
- **District picker** (search by name in three languages, or pincode) replacing the free-text district field.
- **Category picker** that loads state-specific options.
- **Ownership screen** for multi-owner businesses: two simple sliders or bands ("None / Less than half / Half or more").
- **Progress** shown as "Step 3 of 6" for core screens; refinement shows "Optional: answer to unlock N more schemes".
- **Answer summary** at the end of the core flow: one sentence ("You are setting up a pickle business at home in Nagpur, Maharashtra…") with an Edit link per part.
- **Helper mode** toggle at the start: "I am filling this for myself / for someone else".

**Acceptance tests:**

- Phone width (360 px): no horizontal scroll; tap targets at least 44 px.
- Switching language mid-flow keeps every answer.
- The existing banned-word and colour tests pass on new components.
- Screen reader: every option has a label; sensitive-question buttons are reachable by keyboard.

**Do not touch:** the results page layout (Area 2).

---

### M7 — Consent and privacy

**Status:** Partial. `consent_records` table exists (`purpose`, `policy_version`, `granted`, `withdrawn_at`). Delete-my-answers is planned in the redesign spec.

**Depends on:** M5.

**Files to read first:** `supabase/migrations/20260906120000_udyamveda_foundation.sql` (consent_records), `src/app/api/founder/facts/route.ts`, `src/lib/businesses/founder-facts.ts`.

**What to build:**

1. **Consent before saving sensitive answers.** Anonymous founders keep answers in the browser only. When a founder signs in and saves, show one consent screen: what is stored, why, how to delete. Record it in `consent_records` with purpose `founder_profile_sensitive` and the policy version.
2. **Sensitive facts are saved only with consent.** Without consent, sensitive facts are used for the current session's result but not stored on the server.
3. **Delete my answers:** `DELETE /api/founder/facts` removes all facts (and derived snapshots) for the business, keeps the account, writes an audit row.
4. **Download my answers:** a JSON/CSV export of the founder's own facts.
5. **Retention note:** facts unused for 24 months are flagged for deletion (job built later; flag now).

India's Digital Personal Data Protection Act, 2023 applies; the owner should confirm the consent text with a lawyer before public launch (open question Q6).

**Acceptance tests:**

- A signed-in founder who declines consent still sees results; no sensitive fact reaches `business_facts`.
- Withdrawing consent deletes stored sensitive facts.
- Delete removes all facts; a second call is a no-op; another user's facts are untouched (RLS test).

**Do not touch:** non-sensitive fact storage paths beyond adding the consent check.

---

### M8 — Founder profile and persistence

**Status:** Partial. `src/lib/businesses/founder-facts.ts` converts saved answers (including old-style ones); `/api/founder/facts` reads and saves; "About me" page is planned in the redesign spec Stage 2.

**Depends on:** M6, M7.

**Files to read first:** `src/lib/businesses/founder-facts.ts`, `src/lib/start/draft.ts`, `src/lib/start/sync.ts`, `src/app/api/founder/facts/route.ts`, redesign spec Section 4.2.

**What to build:**

1. **Anonymous → signed-in merge:** browser draft answers merge into `business_facts` on sign-in; on conflict, the newer answer wins and the founder is shown what changed.
2. **About me page:** answers grouped by the seven dimensions, each editable; sensitive ones show "hidden" until tapped.
3. **Recompute on edit:** any edit triggers a results refresh and shows "3 schemes changed".
4. **Staleness:** facts past `refresh_after_days` show a soft "Is this still right?" on Home.
5. **Fact provenance:** store `source` (`user`, `derived`, `document`), `answered_at`, `question_version`. `verified_at` stays null until a document check exists (Area 3).
6. **More than one business:** one founder can have two businesses (existing `businesses` table supports it); person, family facts are shared, business facts are per business. Store person/family facts once per user (new `founder_person_facts` table or a `scope` column), not copied into each business.

**Acceptance tests:**

- Merge keeps all answers from both sides; conflict rule tested.
- Editing gender from "prefer not" to "woman" changes CMEGP's rate row on the next results call.
- A founder with two businesses sees the same age and category on both, and different turnover.
- Old-style answers ("Maharashtra", "pre-launch") still convert (existing test).

**Do not touch:** catalog, engine.

---

### M9 — Output contracts to Areas 2–5

**Status:** Partial. Area 2 (results engine) reads canonical facts through `ruleFactsFromCanonical`. Areas 3–5 have no contract yet.

**Depends on:** M8.

**Files to read first:** `src/lib/opportunities/engine/results.ts`, `src/lib/opportunities/engine/types.ts`, `src/lib/opportunities/fact-mapping.ts` (bottom 60 lines).

**What to build:** one typed `FounderProfile` object produced once per request, and four views of it:

| Consumer | View | Contents |
|---|---|---|
| Area 2 Eligibility | `eligibilityFacts` | Raw facts + derived facts (M3) + `because` map + non-answers (don't know / declined) |
| Area 3 My path | `pathFacts` | Entity, registrations held, premises and ownership of premises, documents held, state, activity packs |
| Area 4 Services | `serviceProfile` | Intent (D8), helper mode, language, district, contact consent |
| Area 5 Market linkage | `producerProfile` | Activity, product, district, production facts (D9), collective membership, certifications |

Each view includes `profileVersion` and `computedAt`, so results can be reproduced.

**Acceptance tests:**

- Each view contains only the facts its consumer needs (snapshot test).
- Sensitive facts appear only in `eligibilityFacts`.
- Same raw facts + same catalog version → identical views.

**Do not touch:** the consumers themselves (they are built in their own areas).

---

### M10 — Coverage, personas and analytics

**Status:** Partial. Tests exist for question coverage (`questions-seed.test.ts`), flow simulation (`flow-simulation.test.ts`), rule corrections and the engine.

**Runs alongside every module.**

**What to build:**

1. **Persona suite:** the 14 personas in Section 8 as fixtures in `src/lib/start/__tests__/personas/`, each with raw answers, expected derived facts, and (where stated) expected verdicts.
2. **"Promote bank checks" audit:** a script listing `rule-field-map.json` entries with `treatment: bank_check` that a founder could answer, ranked by how many active records use them. Today 508 of 564 legacy fields are bank checks. Table 6.2 already promotes four (`greenfield`, loan default, government employee in family, prior loan in five years). The script output goes to the owner for decision; no rule changes without approval.
3. **Diversity coverage test:** for every MVP scheme with category-, place- or family-dependent terms, there is at least one persona on each side of the condition.
4. **Funnel analytics events** (no personal values sent): `question_shown`, `question_answered` (with answer state only: answered / dont_know / declined), `flow_completed`, `refine_question_answered`, `profile_edited`. Use the Google Tag Manager container already in the root layout; never send fact values, only question ids.
5. **Weekly quality report** (owner-facing): drop-off by question, don't-know rate by question (high rate = bad wording), decline rate for sensitive questions.

**Acceptance tests:** the suites above run in CI (`npm test`) in under 60 seconds; analytics events contain no fact values (test inspects payloads).

---

## 6. Facts and questions

### 6.1 Fact changes (M1)

Existing 70 facts stay unless listed. Legend: NEW, CHANGED, KEEP (listed only when its role matters).

| Fact key | Dimension | Type and values | Status | Why it exists (who reads it) | Migration of old values |
|---|---|---|---|---|---|
| `filled_by` | intent | enum: `self`, `family_member`, `csc_operator`, `other_helper` | NEW | Helper mode copy; Area 4 services | — |
| `help_wanted` | intent | multi: `grant_subsidy`, `loan`, `registrations`, `find_buyers`, `understand_options` | NEW (asked after results) | Order results; Area 4/5 handoff | — |
| `pincode` | place | 6 digits | NEW (optional) | Derive district, block, rural/urban | — |
| `district_code` | place | LGD code from M2 | NEW | Special-area flags, ODOP, local offices | Free-text `district` matched to a code by name; unmatched stays text and is re-asked |
| `village_or_town_name` | place | text with lookup | NEW (optional) | Place classification per scheme | — |
| `area_type` | place | `rural`, `urban` | CHANGED → derived first, asked only as fallback | Rates by area | Keep as `area_type_self_reported` |
| `permanent_resident_of_state` | person | boolean | NEW | State schemes need residence (Bihar MUY, CMEGP) | — |
| `social_category` | person | `general`, `ews`, `obc`, `sc`, `st` + state-specific codes from M2, `prefer_not` | CHANGED | Category rates and quotas | `ebc` stays `ebc` (Bihar); others unchanged |
| `current_work` | person | `govt_employee`, `private_job`, `self_employed`, `farmer`, `student`, `homemaker`, `unemployed` | NEW | Government employee exclusions; student innovation schemes; youth schemes | — |
| `family_govt_employee` | family | `yes`, `no`, `dont_know`, `prefer_not` | NEW | PM Vishwakarma excludes government employees and their family | — |
| `family_prior_schemes` | family | multi, same list as `prior_schemes` + `none` | NEW | One-person-per-family rules (PMEGP, CMEGP: self and spouse) | — |
| `prior_schemes` | money | multi + `prior_scheme_within_5_years` boolean | CHANGED | PMEGP no repeat subsidy; PM Vishwakarma "no similar loan in past five years" | Existing list kept; new boolean asked only if any scheme ticked |
| `existing_loan_overdue` | money | `no`, `yes`, `dont_know`, `prefer_not` | NEW | Stand-Up India and most bank routes need "not a defaulter" | — |
| `project_kind` | enterprise | `new_unit`, `expand_existing`, `modernise`, `take_over` | NEW | New-unit-only schemes (PMEGP, Stand-Up greenfield); fixes `is_new_unit` | — |
| `investment_plant_machinery_band` | enterprise | bands at ₹2.5 cr, ₹25 cr, ₹125 cr | NEW (gated) | MSME class with turnover | — |
| `owners_count_band` | ownership | `one`, `two_to_five`, `more` | NEW | Ownership branch | Derived as `one` for proprietorship/not registered |
| `women_ownership_band` | ownership | `none`, `under_half`, `half_or_more_with_control`, `all` | NEW | Women-owned enterprise (Stand-Up 51% + control; procurement women-owned) | — |
| `sc_st_ownership_band` | ownership | same bands | NEW | SC/ST-owned enterprise | — |
| `collective_member` | production | multi: `fpo`, `cooperative`, `shg`, `none` | CHANGED from `fpo_member` (boolean) | Collective routes (NRLM, FPO schemes); Area 5 aggregation | `fpo_member: true` → `["fpo"]` |
| `monthly_output` | production | number + unit | NEW (asked after results, producers only) | Area 5 buyer match | — |
| `production_season` | production | months multi | NEW (after results) | Area 5 | — |
| `delivery_radius` | production | `village`, `district`, `state`, `india` | NEW (after results) | Area 5 selling level | — |
| `sells_interstate`, `sells_online` | enterprise | boolean | KEEP (add questions now) | GST test (Area 3) and Area 5 channel fit | — |

### 6.2 Question bank v2 (M4)

Stages follow M5. "Gate" is the `depends_on` condition in words. Hindi is given for new questions; existing questions keep their reviewed Hindi. EXISTS = keep as is; CHANGED = new wording/options; NEW = add.

#### Stage 0 — Before we start

| ID | Question (English) | Hindi | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|---|
| `q_filled_by` | Are you filling this for yourself or for someone else? | यह जानकारी आप अपने लिए भर रहे हैं या किसी और के लिए? | Myself / Family member / CSC or cyber café / Other helper | `filled_by` | — | NEW | Helpers fill most forms in Tier 2/3; copy changes to "their business" |

#### Stage 1 — Activity

| ID | Question | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|
| `q_activity` | What work will you do? | Search in own words, pick up to 2 | `activity_codes` | — | EXISTS | Decides packs, sector rules, licences |

#### Stage 2 — Place

| ID | Question | Hindi | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|---|
| `q_state` | Which state will the work be in? | — | Pick | `state` | — | EXISTS | State schemes, GST thresholds, category lists |
| `q_district` | Which district? (or type your pincode) | आपका ज़िला कौन सा है? (या पिनकोड लिखें) | District search or pincode | `district_code`, `pincode` | — | CHANGED (was free text) | Aspirational/hill/border flags, ODOP, local offices |
| `q_place_name` | Which village or town? | कौन सा गाँव या कस्बा? | Search; "skip" allowed | `village_or_town_name` | Pincode did not resolve rural/urban | NEW | Each scheme defines "rural" differently |
| `q_area` | Is it a village or a town? | — | Village / Town or city | `area_type_self_reported` | Only if place still unknown | CHANGED (fallback) | Rural rates are higher |
| `q_resident` | Are you a permanent resident of {state}? | क्या आप {state} के स्थायी निवासी हैं? | Yes / No / Don't know | `permanent_resident_of_state` | — | NEW | State schemes are for state residents only |

#### Stage 3 — Stage and project

| ID | Question | Hindi | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|---|
| `q_stage` | How far along is your work? | — | Idea / Setting up / Running | `stage` | — | EXISTS | New-unit schemes, business age |
| `q_operating_since` | Since when has it been running? | — | Month + year | `operating_since` | Running | EXISTS | Startup and business-age limits |
| `q_project_kind` | What is this project? | यह प्रोजेक्ट किस तरह का है? | A new unit / Growing my current business / New machines for current business / Taking over a business | `project_kind` | Stage is setting up or running | NEW (promoted from bank check) | PMEGP and Stand-Up India fund only new units |

#### Stage 4 — Size and money

| ID | Question | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|
| `q_project_cost` | How much will the whole project cost? | Bands | `project_cost_band` | — | EXISTS | Scheme caps, calculator |
| `q_turnover` | How much do you expect to sell in a year? | Bands | `annual_turnover_band` | — | EXISTS | FSSAI type, GST, MSME class |
| `q_investment_pm` | How much is (or will be) invested in machines and equipment? | Bands | `investment_plant_machinery_band` | Turnover band above ₹10 crore, or manufacturing project cost above ₹2.5 crore | NEW (rarely shown) | MSME class uses investment and turnover |
| `q_workers` | How many people will work, including you? | Number | `workers_count` | — | EXISTS | Shop Act, EPFO/ESIC |
| `q_own_money` | How much money can you put in yourself? | Bands | `own_contribution_band` | — | EXISTS | Own-contribution check |
| `q_needs_loan` | Will you need a loan? | Yes / No / Not sure | `needs_loan` | — | EXISTS | Credit routes |

#### Stage 5 — Premises

| ID | Question | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|
| `q_premises` | Where will the work happen? | Options | `premises_type` | — | EXISTS | Licences, documents |
| `q_premises_owner` | Who owns that place? | Self / Family / Landlord / Government | `premises_owner` | Premises chosen | EXISTS | Consent/NOC task |
| `q_land_pond` | Is the land or pond yours? | Owned / Family / Registered lease / Informal / None | `land_or_pond_status` | Farm, livestock or fisheries packs only | EXISTS (add pack gate) | NLM, PMMSY, AIF need ownership or registered lease |

**Stage 6 — Ownership and registrations** (first result shown after this stage)

| ID | Question | Hindi | Answer | Facts | Gate | Status | Why |
|---|---|---|---|---|---|---|---|
| `q_entity` | What form is your business in? | — | Options | `entity_type` | — | EXISTS | Entity-limited schemes (80-IAC, DPIIT, NLM) |
| `q_women_share` | How much of the business is owned by women? | व्यापार में महिलाओं की हिस्सेदारी कितनी है? | None / Less than half / Half or more, and they control it / All | `women_ownership_band` | Entity has more than one owner | NEW | Stand-Up India and women-owned procurement quotas need 51% + control |
| `q_scst_share` | How much is owned by SC or ST owners? | व्यापार में SC या ST मालिकों की हिस्सेदारी कितनी है? | Same bands + Prefer not to say | `sc_st_ownership_band` | Entity has more than one owner | NEW (sensitive) | Stand-Up India; SC/ST-owned procurement sub-target |
| `q_have` | Tick what you already have | — | Checklist | `aadhaar_mobile_linked`, `has_pan`, `has_bank_account`, `udyam_registered`, `gst_registered`, `shop_act_registered`, `training_certificate`, `dpiit_recognized` | Options gated by pack | EXISTS | Readiness; prerequisites (Udyam, DPIIT) |
| `q_fssai` | Do you have a food licence (FSSAI)? | — | Options | `fssai_status` | Food packs | EXISTS | Food licence path |

**Stage 7 — About you** (each with a reason line and "prefer not to say" where sensitive)

| ID | Question | Hindi | Answer | Facts | Gate | Status | Why line (English) |
|---|---|---|---|---|---|---|---|
| `q_age` | How old are you? | — | Number | `applicant_age_years` | — | EXISTS | "Many schemes have age limits, like 18–40 or 18–45." |
| `q_gender` | Are you a woman, a man or transgender? | — | Options + prefer not | `gender` | — | EXISTS | "Women and transgender founders get a higher subsidy in several schemes." |
| `q_category` | Which category do you belong to? | — | **State-specific options from M2** + prefer not | `social_category` | — | CHANGED | "SC, ST, OBC and some state groups get a higher subsidy or a reserved share." |
| `q_minority` | Do you belong to a notified minority community (Muslim, Christian, Sikh, Buddhist, Jain or Parsi)? | — | Yes / No / Prefer not | `minority_community` | — | CHANGED (name the six) | "Some loans and PMEGP's higher rate include minority founders." |
| `q_disability` | Do you have a disability? | — | Yes / No / Prefer not | `has_disability` | — | EXISTS | "Persons with disability get the higher rate in several schemes." |
| `q_ex_serviceman` | Have you served in the armed forces? | — | Yes / No | `ex_serviceman` | — | EXISTS | "Ex-servicemen get special rates and age relaxation." |
| `q_education` | How far have you studied? | — | Options | `education_level` | — | EXISTS | "Some schemes need Class 8, 10 or 12 pass." |
| `q_current_work` | What do you do right now? | आप अभी क्या करते हैं? | Government job / Private job / Own business / Farming / Student / Homemaker / Looking for work | `current_work` | — | NEW | "Some schemes are not for government employees; some are only for students." |
| `q_income` | What is your family's yearly income? | — | Bands + prefer not | `annual_family_income_band` | Only if a state scheme in the founder's state uses income | EXISTS (add gate) | "Some state schemes are only for families below an income limit." |

#### Stage 8 — Family and history

| ID | Question | Hindi | Answer | Facts | Gate | Status | Why line |
|---|---|---|---|---|---|---|---|
| `q_family_govt` | Does anyone in your family (husband/wife, parents, children) work for the government? | क्या आपके परिवार में (पति/पत्नी, माता-पिता, बच्चे) कोई सरकारी नौकरी करता है? | Yes / No / Don't know / Prefer not | `family_govt_employee` | Artisan pack or a scheme with this rule is a candidate | NEW (promoted from bank check) | "PM Vishwakarma is not for families of government employees." |
| `q_prior_subsidy` | Have you taken a government subsidy or scheme loan before? | — | Yes / No | `received_govt_subsidy_before` | — | EXISTS | "Most schemes give a subsidy only once." |
| `q_prior_schemes` | Which ones? | — | Multi | `prior_schemes` | Previous answer yes | EXISTS | Same |
| `q_prior_when` | Was it in the last 5 years? | क्या यह पिछले 5 साल में लिया था? | Yes / No / Don't remember | `prior_scheme_within_5_years` | Any prior scheme ticked | NEW | "PM Vishwakarma checks loans taken in the last five years." |
| `q_family_schemes` | Has your husband or wife already taken PMEGP, CMEGP or a similar subsidy? | क्या आपके पति/पत्नी पहले PMEGP, CMEGP या ऐसी कोई सब्सिडी ले चुके हैं? | Multi + No + Don't know | `family_prior_schemes` | Married or prefer not (no marital question; show to all adults, "Not applicable" option) | NEW | "Only one person per family can get PMEGP or CMEGP." |
| `q_loan_overdue` | Do you have any loan that is overdue right now? | क्या अभी आपका कोई लोन बकाया (overdue) है? | No / Yes / Don't know / Prefer not | `existing_loan_overdue` | Needs loan = yes or not sure | NEW (promoted from bank check) | "Banks check this first. If yes, we'll show routes that still work." |

#### Stage 9 — Pack follow-ups (refinement, one at a time)

All existing stage-9 questions stay (`q_exact_cost`, `q_matches_odop`, `q_exports`, `q_sells_packaged`, poultry, goat, piggery, `q_artisan_trade`, `q_rooms`, `q_innovative`, `q_incorporation`) with these changes:

| ID | Change | Why |
|---|---|---|
| `q_matches_odop` | Replace with a derived check when `district_code` and `district_odop` are known; ask only "Is your product {district's ODOP product}?" with the product named | Founders do not know their district's ODOP |
| `q_sells_interstate` (NEW) | "Will you sell to buyers in other states?" | GST from ₹0 for inter-state goods; Area 5 selling level |
| `q_sells_online` (NEW) | "Will you sell on Amazon, Flipkart, Meesho or similar?" | GST e-commerce rules; Area 5 channels |
| `q_collective` (CHANGED from FPO) | "Are you a member of an FPO, cooperative or SHG?" | NRLM, FPO and cooperative routes; aggregation for Area 5 |
| `q_student_institution` (candidate) | Only if `current_work = student` and a student-innovation record is a candidate | Add only when such a record is in the MVP catalog (principle 2) |

#### After results (not onboarding)

| ID | Question | Facts | Shown when |
|---|---|---|---|
| `q_help_wanted` | What help do you want first? | `help_wanted` | On the results page, once |
| `q_monthly_output`, `q_season`, `q_delivery` | How much do you produce in a month? Which months? How far can you deliver? | D9 facts | When the founder opens "Where to sell" (Area 5) |

**Candidates not added (and why):** marital status, BPL/ration-card type, widow/single-woman status, religion beyond minority yes/no. myScheme asks some of these; we add each only when an MVP catalog rule or rate needs it, per principle 2.

### 6.3 State-specific category options (M2, verify before seeding)

| State | Options shown (code: label) | Note |
|---|---|---|
| Central / default | `general`, `ews`, `obc`, `sc`, `st`, `prefer_not` | OBC in the central list may differ from the state list; the founder answers as per their certificate |
| Bihar | `general`, `ews`, `bc` (Backward Class, Annexure II), `ebc` (Extremely Backward Class, Annexure I), `sc`, `st`, `prefer_not` | Bihar MUY treats EBC as its own group; derivations map `bc` and `ebc` to `obc` where a central rule needs it |
| Maharashtra | `general`, `ews`, `obc`, `sebc`, `vjnt` (VJ/NT groups), `sbc`, `sc`, `st`, `prefer_not` | Exact group names and sub-groups to be checked against the state list before seeding |
| Uttar Pradesh | `general`, `ews`, `obc`, `sc`, `st`, `prefer_not` | |

Each state option stores `maps_to_central` (e.g. `ebc → obc`, `vjnt → obc` if the central list includes the community; otherwise `unknown`), so central rules read a central category and state rules read the state code.

---

## 7. Derived facts (M3)

"Inputs" are fact keys from Section 6. "Unknown when" lists the inputs that, if missing or declined, make the derived value unknown.

| Derived key | Logic | Inputs | Unknown when | Used by |
|---|---|---|---|---|
| `special_category_pmegp` | True if any: SC, ST, OBC (incl. state groups mapping to OBC), minority, woman, transgender, ex-serviceman, disability, district flagged North-East, aspirational, hill or border. False only if all are known and none apply | `social_category`, `minority_community`, `gender`, `ex_serviceman`, `has_disability`, `district_code` flags | Any input missing and no other input already makes it true | PMEGP rates (when the scheme is renewed) |
| `special_category_cmegp` | True if any: woman, SC, ST, ex-serviceman, disability | `gender`, `social_category`, `ex_serviceman`, `has_disability` | Same rule | CMEGP rates (already encoded in `benefit_rates` rows; move them onto this key) |
| `area_rural_pmegp` | Village as per revenue records, or a town with population not above 20,000 (**verify against the PMEGP guideline text before coding**) | `village_or_town_name`/`pincode` + M2 place data | Place unresolved | PMEGP rates |
| `area_rural_default` | `area_type` from place data, else self-reported | place facts | Both unknown | All other rural/urban rates |
| `age_limit_cmegp_ok` | Age 18 or above (no upper limit; owner decision 1 Nov 2026) | `applicant_age_years` | Age unknown | CMEGP rule |
| `is_new_unit` | `project_kind = new_unit`, or stage idea/setting up with no project kind | `project_kind`, `stage` | Both unknown | PMEGP, Stand-Up India, CMEGP |
| `enterprise_size` | Micro if investment ≤ ₹2.5 cr and turnover ≤ ₹10 cr; small if ≤ ₹25 cr and ≤ ₹100 cr; medium if ≤ ₹125 cr and ≤ ₹500 cr. If investment unknown, use turnover alone only when the band sits fully inside one class (current behaviour) | `investment_plant_machinery_band`, `annual_turnover_band` | Bands straddle a limit | MSME-limited schemes |
| `women_owned_enterprise` | Proprietor who is a woman; or `women_ownership_band` is half-or-more-with-control or all | `entity_type`, `gender`, `women_ownership_band` | Inputs missing | Stand-Up India, procurement |
| `sc_st_owned_enterprise` | Same pattern with SC/ST | `entity_type`, `social_category`, `sc_st_ownership_band` | Inputs missing | Stand-Up India, procurement |
| `govt_employee_household` | `current_work = govt_employee` or `family_govt_employee = yes` | both | Both unknown | PM Vishwakarma exclusion |
| `one_per_family_used` | Family or self already took the named scheme | `prior_schemes`, `family_prior_schemes` | Unknown | PMEGP, CMEGP |
| `similar_loan_last_5y` | Prior PMEGP / Mudra / PM SVANidhi (or similar) with `prior_scheme_within_5_years` | `prior_schemes`, `prior_scheme_within_5_years` | Unknown | PM Vishwakarma |
| `is_state_resident` | `permanent_resident_of_state` | — | Unknown | State schemes |
| `district_odop_match` | Activity matches district ODOP product | `activity_codes`, `district_code` | District unknown | UP ODOP |
| `business_age_years` | Existing | `operating_since` | — | Startup schemes |
| `is_youth` | Not a single fact: each scheme's rule reads `applicant_age_years` with its own band | — | — | Do not create a shared "youth" flag |

---

## 8. Persona suite (M10)

Each persona is a fixture. Expected values are only those this PRD can state with a source; everything else is asserted as "unknown" or left to engine snapshot tests.

| # | Persona | Key raw answers | Expected derived values | Expected verdicts that this PRD can state |
|---|---|---|---|---|
| P1 | Sunita, home pickles, Nagpur | Woman, 34, OBC, urban, new unit, proprietorship, project ₹4 lakh | `special_category_cmegp` true; `special_category_pmegp` true; `is_new_unit` true | CMEGP: special urban rate (25%, own 5%) |
| P2 | Rakesh, broilers + pond, Gaya | Man, 29, EBC (Bihar), rural, 500 broilers, earthen pond, class 12 | `special_category_pmegp` true only if his EBC community maps to the central OBC list, else unknown (test both); `area_rural_default` true | NLM poultry: not for you (broiler unit, not a breeding unit); Bihar MUY: category fits, window closed |
| P3 | Imran, woodcraft, Saharanpur | Man, 38, minority yes, carpenter, proprietorship, no family government job | `special_category_pmegp` true; `special_category_cmegp` n/a (UP); `govt_employee_household` false; `district_odop_match` true (Saharanpur woodcraft; verify) | PM Vishwakarma: trade fits; CM-YUVA: age fits (21–40) |
| P4 | Pooja, beauty parlour, Pune | Woman, 27, General, urban, project ₹8 lakh | `special_category_cmegp` true | CMEGP: ₹2 lakh subsidy on ₹8 lakh, own ₹40,000 |
| P5 | Ramesh, cold store, Latur | Man, 52, General, rural, FPO member | `special_category_cmegp` false; `age_limit_cmegp_ok` true | CMEGP: age fits (18+) |
| P6 | Ex-serviceman dairy, Satara | Man, 50, General, ex-serviceman, rural | `special_category_cmegp` true; `age_limit_cmegp_ok` true | CMEGP: age fits (18+) |
| P7 | Kavita, ST woman, Bihar, partnership 60% owned by her | Partnership, `women_ownership_band` half-or-more-with-control, `sc_st_ownership_band` half-or-more | `women_owned_enterprise` true; `sc_st_owned_enterprise` true | Stand-Up India: category fits (project above ₹10 lakh) |
| P8 | Arjun, SaaS, Pune | Man, 24, Pvt Ltd incorporated 2025, DPIIT no | `is_new_unit` true; `business_age_years` < 2 | Startup schemes that need DPIIT recognition show it as the one step to take first |
| P9 | Meena, potter, UP, husband is a government teacher | Woman, 41, OBC, `family_govt_employee` yes | `govt_employee_household` true | PM Vishwakarma: not for you |
| P10 | Ravi, transgender founder, UP, tailoring | Transgender, 30, General | `special_category_pmegp` true; `special_category_cmegp` n/a | — |
| P11 | General man in an aspirational district | Man, 35, General, district flagged aspirational | `special_category_pmegp` true (place) | — |
| P12 | Helper mode: CSC operator for a 45-year-old farmer with no PAN | `filled_by` csc_operator, `has_pan` false | — | Udyam Assist path offered (Area 3) |
| P13 | Running shop opening a second unit | Stage running, `project_kind` new_unit | `is_new_unit` true (fixes current bug) | — |
| P14 | Declines every sensitive question | All sensitive = prefer not | `special_category_*` unknown | Results still shown; category-dependent rates show "depends on your category" |

---

## 9. Where onboarding fits with the other areas

| Area | What it needs from onboarding | Built in |
|---|---|---|
| Area 2 Eligibility and results | `eligibilityFacts` (M9): raw + derived + non-answers | Existing engine (`buildResults`) |
| Area 3 My path | Entity, registrations held, premises, documents held, state, packs | Redesign spec Stage 4 |
| Area 4 Services (assisted filing) | Intent, helper mode, language, district, contact consent | Later |
| Area 5 Market linkage | Activity, district, production facts, collective membership | PRD tab "Market linkage" |

---

## 10. Out of scope for this area

- Document upload and verification of answers (Area 3; `verified_at` stays null until then).
- Scheme rule edits (owner approval required; M10 only produces the audit list).
- New catalog records.
- Voice input, WhatsApp onboarding (later).
- States beyond Maharashtra, Uttar Pradesh and Bihar for reference data (Jharkhand and Delhi only where records already exist).

---

## 11. Open questions for the owner

| # | Question | Default if not answered |
|---|---|---|
| Q1 | Ask `q_current_work` and family questions to everyone, or only when a candidate scheme needs them? | Only when needed (gate by candidate records) |
| Q2 | Show the first result after Stage 6 (before "About you")? | Yes; About you runs as refinement |
| Q3 | Use pincode as the main place input, or district + village name? | District first, pincode optional |
| Q4 | Store person facts once per user (new table) or per business with a scope column? | Scope column on `business_facts` (smaller change) |
| Q5 | Which Marathi reviewer approves new copy? | Owner reviews |
| Q6 | Lawyer review of consent text under the DPDP Act before public launch? | Required before launch, not before the cohort test |

## 12. Facts to verify before seeding (do not code from memory)

- PMEGP definition of "rural area" (village / town population limit) — current PMEGP guidelines.
- PMEGP renewal status and whether special-category terms changed in the renewal.
- Maharashtra category groups and their exact codes; Bihar Annexure I/II naming.
- NITI Aayog aspirational districts list for Maharashtra, UP, Bihar; hill and border area notifications.
- UP ODOP list per district (odopup.in).
- Stand-Up India validity after FY2025 (SBI page last updated 2020).
- PM Vishwakarma "family" definition for the government-employee exclusion.

## 13. Sources

- [Bank of Maharashtra — PMEGP](https://bankofmaharashtra.bank.in/pmegp): special category list (SC, ST, OBC, minorities, women, ex-servicemen, transgenders, differently abled, NER, aspirational districts, hill and border areas), rates 15/25% and 25/35%, own contribution 10%/5%, Class 8 rule, one person per family, new units only.
- [Bank of Maharashtra — CMEGP](https://bankofmaharashtra.bank.in/cmegp): special category (SC/ST, women, ex-servicemen, differently abled), residence, one per family. This page gives age 18–45 with 5-year relaxation; the owner chose 18+ on 1 Nov 2026, so the page's age limit is not used. Also encoded in the repo's `benefit_rates` seed.
- [SBI — Stand-Up India](https://sbi.bank.in/web/get-business-product-information/stand-up-india): ₹10 lakh–₹1 crore, greenfield, SC/ST and/or woman, 51% shareholding and controlling stake, not in default.
- [News On AIR — revised MSME classification](https://newsonair.gov.in/govt-notifies-revised-criteria-for-classifying-msmes): micro ₹2.5 cr / ₹10 cr, small ₹25 cr / ₹100 cr, medium ₹125 cr / ₹500 cr from 1 April 2025.
- PM Vishwakarma eligibility (no similar loan in past five years, one member per family, government employees and family excluded): repo seed `supabase/seed/verified_central_artisan_programs.sql`, sourced from the official guidelines.
- UP CM-YUVA, Bihar MUY, NLM, PMMSY terms: sources in the main PRD tab.
- myScheme onboarding (gender, age, state, area, category, disability, minority, student, employment, government employee, occupation, BPL, family income): owner's screenshots, October 2026.
- Repo `OxAsh11/UdyamVeda` at `5f8758b`: `supabase/seed/mvp/facts.json`, `questions.json`, `rule-field-map.json`, `src/lib/opportunities/fact-mapping.ts`, `src/lib/start/*`, `docs/superpowers/*`.
