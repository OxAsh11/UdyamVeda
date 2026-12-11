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

## 11. Full-catalog eligibility map + detail structure (2026-12-09)

- `docs/mvp/eligibility-map-all-schemes.md` (generated by `scripts/mvp-eligibility-map.ts` from the live catalog): all 187 Table 3 schemes, 685 machine criteria mapped to Stage 1–8 / Stage 9 / never-asked / bank-check / unmapped. Headline: 133 criteria (19%) decidable from Stage 1–8, 20 need Stage 9, 532 are bank/department checks, 0 unmapped, 0 reading a never-asked fact. 120 schemes stale (>60 days; last checked Sep–Oct 2026).
- Web spot-checks: PMEGP pause and PMFME end (30 Sep 2026, continuation proposed) confirm existing `pending_renewal` statuses; Stand-Up India was Cabinet-extended 11 Nov 2026 to 31 Mar 2031 while Table 3 said `closed` — correction generated in `20261209150000_freshness_corrections.sql` (pending SQL Editor apply).
- Scheme detail (dashboard + public): added Scheme facts (type/coverage/status/authority/window/last-checked), readiness summary (ready/total + required still to arrange), fine-print section, and a stale-information banner. Helpers + tests in `src/lib/founder/detail.ts`.

## 12. Flagship normalization (2026-12-09, pending remote apply)

- `supabase/seed/mvp/flagship-corrections.json`: bank-check criteria converted to Stage 1–8-checkable rules where the facts genuinely decide — PMEGP (`is_new_project` → stage + subsidy/prior-scheme exclusions + education-vs-cost), PMFME (`is_existing_unit_in_operation` → stage/ODOP, `is_unincorporated` → entity_type, + age/education/family), Mudra (`citizenship` → derived country), CGTMSE (+ Udyam, PAN, trading eligible), AIF (agri-activity contains + temporary-extension window note to 31 Mar 2027), AHIDF (eligible-activity contains), PM Vishwakarma (+ 5-year loan, govt/family exclusions). Genuine bank decisions (appraisal, eligible institution, viability, business plan) stay bank checks.
- Generated, not yet applied remotely: `20261209151000_flagship_normalization.sql` (7 corrections) alongside `20261209150000_freshness_corrections.sql` (Stand-Up India). Apply both in the Supabase SQL Editor, then regenerate the eligibility map.
- Persona tests: `src/lib/opportunities/engine/__tests__/flagship-personas.test.ts` (22 cases).

## 13. Applies verified live (2026-12-09)

- Verified via PostgREST: `20261209140000_questions_seed_v7.sql` (53 active questions incl. `q_permanent_resident`, sells-online/interstate gone), `20261209141000_mvp_foundation_seed_v3.sql` (exports packs), Stand-Up India `active`, and all 7 flagship rule corrections live. Persona smoke against live rules: PMEGP/PMFME/CGTMSE/Vishwakarma complete profiles → eligible; partial PMEGP → possible (never false-eligible).
- Map regenerated from live: 698 criteria, 151 (22%) Stage 1–8-decidable, 526 bank checks, 116 stale.
- PM-KUSUM re-verified: implementation extended to 31 Mar 2027 (MNRE OM 28 Sep 2026) — Table 3 said `closed`; correction added to `freshness-corrections.json`, regenerated `20261209150000_freshness_corrections.sql` (2 corrections) — **re-apply this file**.
- SFURTI/ASPIRE assessed: institution/cluster-led routes, no founder-level criteria to convert; rules left as institution checks. 78 active schemes still carry ≥3 bank criteria (mostly niche: cultural grants, space/VC funds, EPCG) — conversion continues flagship-by-flagship by founder demand.

## 14. Coverage truth + cooperative tier (2026-12-09)

- Table 3 holds 187 records total (176 central, 11 state — only MH/UP/Bihar/Jharkhand/Delhi — incl. ~17 registration/licence records). Benchmark: myScheme lists 4,700+ central+state schemes (714 central / 4,058 state facets, Nov 2026 register count). Coverage is therefore ~24% of listed central schemes and <1% of state schemes; expansion is a discovery→normalization→publish pipeline, not a tweak.
- Cooperative tier converted: Ayushman Sahakar (entity_type=cooperative + healthcare activity), Yuva Sahakar (entity_type=cooperative + registration_age_years ≥ 0.25). Assessed and left bank-verified: Nandini Sahakar (women-cooperative registry status; women-ownership derivation unreliable), Credit Enhancement Guarantee for SCs (only entity-form convertible, near-zero discrimination; control-period/lender remain bank-side).
- `20261209151000_flagship_normalization.sql` regenerated with 9 corrections — re-apply the whole file.

## 15. Catalog expansion discovery (2026-12-09)

- Correction: the myScheme scrape already exists in this repo — `scripts/fetch_myscheme.py` fetched **4,772 schemes with full details + 52,712 FAQs** into `data/myscheme.db` (2026-11-28). The 4,700+/714-central/4,058-state figures match this DB (Central 711, State 793, State/UT 3,264).
- Applies verified live (PM-KUSUM active; Ayushman/Yuva fields live); eligibility map regenerated from live (698 criteria, 151 Stage 1–8-decidable = 22%).
- `scripts/mvp-catalog-expansion.py` dedupes the scrape against Table 3 (name-token overlap; 61 matched = a floor since our titles are paraphrases) → `docs/mvp/catalog-expansion-candidates.md`: Batch 1 = 179 central priority-ministry business-relevant candidates; Batch 2 = 113 MH/UP/Bihar/Jharkhand business-relevant candidates. Caveat: myScheme splits parent schemes into component records (e.g. Spices Board sub-components) — collapse to parents during verification.
- Pipeline per candidate: verify on official source → transcribe record → normalize rules to Stage 1–8 facts → reviewer-publish via generated SQL → regenerate map. Batches of ~8 parents at a time (P04 pattern).

## 16. Batch 1 executed (2026-12-09, pending remote apply)

- Visibility answer: `data/myscheme.db` is local-only (untracked, no app code reads it) — available for tallying/candidate work, **not** visible to users/recommendations until imported into Table 3.
- New seed `supabase/seed/mvp/batch1-catalog.json`: 6 new records — Coir Udyami Yojana, Agri-Clinics & Agri-Business Centres, Mahila Samriddhi Yojana (NBCFDC), New Swarnima for Women (NBCFDC), Micro Credit Finance (NSFDC), Green Business Scheme (NSKDC) — plus 2 corrections (Khadi Gramodyog Vikas Yojana, PM SVANidhi rules + restructured tranches). Khadi/SVANidhi already existed (dedupe matcher had missed them); Coir Vikas also exists and was left unchanged (institution route).
- 4 new bank-check mappings added to `rule-field-map.json`.
- Generated, pending SQL Editor apply (in order): `20261209153000_rule_field_mappings_v3.sql`, then `20261209154000_batch1_catalog_expansion.sql`. Generator: `scripts/mvp-batch-sql.mjs`.
- Personas: `batch1-personas.test.ts` (20 cases). Assessed and deferred: Handloom Marketing Assistance + Jute Diversification (agency/institution routes), I-CARE (farmer-input, weak enterprise fit).
- First apply failed and rolled back entirely (deferred constraint trigger at commit). Diagnosis (2026-12-09): NOT the corrections — `publish_catalog_correction` copies `opportunity_sources` generically and both Khadi/SVANidhi primaries pass every invariant check. The blocker was completeness: `assert_approved_catalog_version` requires ≥0.95, and five new records shipped at 0.90–0.94. Fixed by raising them to 0.96 in the seed and regenerating `20261209154000_batch1_catalog_expansion.sql` (same filename; never successfully applied, so regeneration is correct). Rule-mappings v3 had already applied in its own transaction. Re-run only the regenerated batch file.
- Second blocker found on re-check (2026-12-09): Coir Udyami's primary source was plain `http://` (fails the invariant's `^https://` check) — fixed to https in seed + regenerated SQL. `publish_catalog_record` does register sources itself (verified on CMEGP's Dec-9 publish: registry ids populated), so the absent registry rows were just the rolled-back transaction; as belt-and-braces, `20261209154500_source_registry_batch1.sql` (generated by `scripts/mvp-source-registry-sql.mjs`) pre-registers the 6 primary URLs idempotently. Apply order: registry file first, then the regenerated batch file.

## 17. myScheme dataset: GitHub export + Supabase staging (2026-12-09)

- Decision: the 129 MB local sqlite (`data/myscheme.db`, git-ignored) is exported, not committed raw — `scripts/export_myscheme_dataset.py` writes `data/myscheme-export/schemes.jsonl.gz` (4.0 MB, 4,772 curated schemes; raw API blobs excluded as they duplicate the *_md fields) + `faqs.jsonl.gz` (3.6 MB, 52,712 FAQs) + `manifest.json`. Committed to git alongside the export/import tooling.
- Supabase staging: `20261209170000_myscheme_staging.sql` (renamed from `…160000` — timestamp collided with the already-applied `20261209160000_freshness_flagship_delta.sql`; DDL was not yet applied, so the rename is clean) creates `myscheme_schemes_raw` + `myscheme_faqs_raw` (reviewer-only RLS). Import via `scripts/mvp-myscheme-import.mjs` (batched PostgREST upserts from the exported files; idempotent). **Done 2026-12-09: DDL applied, import complete — 4,771 schemes (1 duplicate slug `tufs` merged, its 12 FAQs remapped) + 52,700 FAQs live in staging (verified by count).**
- Engine visibility path: staging is NOT recommendations. Schemes become user-visible only through the expansion pipeline (verify → normalize → publish into `opportunities`), in batches — Batch 1 joined Table 3 pending apply (§16). A future "discovered, unverified" browse surface over staging is possible but must never carry eligibility verdicts.
- Goal: holistic coverage — 187 today vs 4,772 scraped (711 central / 793 state / 3,264 state-UT / 4 unlabelled). Expansion proceeds ministry/state batch by batch (§15 pools: 179 central priority + 113 target-state candidates, matcher floor).

## 18. Batch 2 executed (2026-12-09, pending remote apply)

- State batch (MH/Bihar/Jharkhand/UP), seed `supabase/seed/mvp/batch2-catalog.json`: 8 new records — Financial Assistance to Disabled (MH), Trained Disabled (MH), Mukhyamantri Prakhand Parivahan (Bihar bus Rs 5L), Gram Gadi (Jharkhand), Mahila Kisan (MH LIDCOM), Micro Credit Finance-LIDCOM (MH), Gattai Stall (MH LIDCOM), Svadeshi Gau Samvardhan (UP). First rules to use the new Stage-3 `permanent_resident_of_state` fact as a deciding criterion.
- Collapsed as duplicates/components of existing records: CMEGP-Maharashtra, Bihar MMUY components (Alpasankhyak/SC-ST/EBC/Mahila/Yuva Udyami), Jharkhand Rojgar Srijan.
- 3 new bank mappings (driving licence, vehicle permit, Charmakar community). Apply order: `20261209171000_rule_field_mappings_v4.sql` → `20261209172000_source_registry_batch2.sql` → `20261209173000_batch2_catalog_expansion.sql`. Personas: `batch2-personas.test.ts` (19 cases). **Applied and verified live 2026-12-09: 201 schemes, 25 pack rows.**

## 21. Batch 5 executed (2026-12-09, pending remote apply)

- Mixed central+state batch, seed `supabase/seed/mvp/batch5-catalog.json`: 7 new records — PM-DAKSH (pending_renewal; Budget 2026-27 merges it into PMKVY), Kerala minority-widows self-employment loan (KSMDFC), J&K AASRA (premium support), Aamar Dukan On Wheels (Assam), I-CARE jute (National Jute Board), Handloom Marketing Assistance (NHDP incentive), Jute Diversification (NJB). New state coverage: Kerala, J&K, Assam, West Bengal (I-CARE locations).
- Rule lesson: a bank-check field inside an `any` branch always passes under reviewer checks, silently voiding the gate — PM-DAKSH's Safai-Mitra branch was removed; DNT/Safai-only applicants now correctly land in needs-information instead of false-eligible.
- 5 new bank mappings (widow status, employment exchange, JCI registration, handloom mark, jute experience). Apply order: `20261209185000_rule_field_mappings_v7.sql` → `20261209186000_source_registry_batch5.sql` → `20261209187000_batch5_catalog_expansion.sql`. Personas: `batch5-personas.test.ts` (19 cases).
- Batch-count outlook: Batches 1–5 added 28 records (187→212 live, +7 pending = 219). Remaining genuinely-new enterprise parents are thinning (central pool mostly covered; state pools long-tail components) — estimate 3–6 more batches of ~8 to reach the enterprise-relevant universe, after which expansion shifts to long-tail state schemes and freshness maintenance of the stale queue (112 schemes).

## 19. Batch 3 executed (2026-12-09, pending remote apply)

- Central batch, seed `supabase/seed/mvp/batch3-catalog.json`: 4 new records — UNNATI 2024 (DPIIT gazette verified: NE-8 states, CII 30%/50%, min investment ₹50L–1Cr by unit type, registration extended to 30.09.2026), PM Bhartiya Janaushadhi Pariyojana (PMBI guidelines verified; status pending_renewal — interim extension to 30.09.2026, revised approval sought), e-NAM (market access), Jute Design Resource Centre (NJ​B design support). Collapsed/deferred: NLM components (eebdsrs, smbdlp — covered by NLM record), Samriddhi/Student READY (institution/student routes), PM-DAKSH (unverified this round).
- Engine quirk found: canonical `entity_type` rules are rewritten by the `entity_type_legacy` derivation to legacy values (`private_limited` → `private_limited_company`, `not_registered` → `individual`); Batch 3 rules use legacy vocabulary. Catalog-wide cleanup of older canonical entity rules (P04 MMUY/CMEGP `private_limited`/`not_registered` cases) is a known latent issue.
- 2 new bank mappings (pharmacist qualification, mandi registration). Apply order: `20261209174000_rule_field_mappings_v5.sql` → `20261209175000_source_registry_batch3.sql` → `20261209180000_batch3_catalog_expansion.sql`. Personas: `batch3-personas.test.ts` (12 cases). **Applied and verified live 2026-12-09: 205 schemes, 9 Batch-3 pack rows (194 total), map regenerated (765→774 criteria).**

## 20. Batch 4 executed (2026-12-09, pending remote apply)

- State continuation, seed `supabase/seed/mvp/batch4-catalog.json`: 7 new records — Mukhyamantri Gram Parivahan Yojana (Bihar, verified SC/ST/EBC + 21+ + licence), Sambal Divyangjan self-employment loan (Bihar, verified Rs 2L/18–60/40%+), Mahila Samriddhi (Maharashtra LIDCOM, distinct from Batch 1 NBCFDC scheme), Kisan Samriddhi (Jharkhand solar units 90%), Bhausaheb Fundkar Falbag (Maharashtra orchard 100% cost 50:30:20, verified), Beej Masaale (Bihar spice seed), BBOCWWB tool grant (Bihar). `permanent_resident_of_state` (Stage 3) is a deciding criterion in most rules.
- Deferred: Krishi Input Anudan (event-based disaster relief), Nari Shakti (umbrella welfare), LIDCOM Training (terms unstated).
- 2 new bank mappings (land record, construction-worker registration). Apply order: `20261209181000_rule_field_mappings_v6.sql` → `20261209182000_source_registry_batch4.sql` → `20261209183000_batch4_catalog_expansion.sql`. Personas: `batch4-personas.test.ts` (19 cases).

## 22. Batch 6 executed (2026-12-09, pending remote apply)

- State continuation, seed `supabase/seed/mvp/batch6-catalog.json`: 7 new records — NBCFDC General Loan (central), UP Artificial Limbs grant, UP Free Motorized Tricycle (80%+ disability, ≤Rs 1.5L), Jharkhand Cycle Sahayata (women construction workers), Bihar Makhana seed (75%), Bihar Mushroom Kits (90%), Namo Shetkari Mahasanman Nidhi (Maharashtra PM-KISAN top-up Rs 6,000/yr). Deferred: Krishi Input Anudan (event-based), Nari Shakti (umbrella welfare), LIDCOM Training (terms unstated).
- 1 new bank mapping (`jbocww_registered`); `land_record_verified` already existed since Batch 4 (v6) — earlier wording claiming 2 new was wrong. Apply order: `20261209188000_rule_field_mappings_v8.sql` → `20261209189000_source_registry_batch6.sql` → `20261209190000_batch6_catalog_expansion.sql`. Personas: `batch6-personas.test.ts` (16 cases). **Applied and verified live 2026-12-09: 226 schemes, 255 pack rows, 581 mappings; every Batch 6 rule field resolves (mapped or canonical).**

## 23. Batch 7 executed (2026-12-09, pending remote apply)

- State continuation, seed `supabase/seed/mvp/batch7-catalog.json`: 8 new records — Tin Stall Gatai Kamgar (MH), Saksham Jharkhand Kaushal Vikas (free training+stipend), Craftsman Training stipend (MH ITI), AGR-50 Tractor Assistance (Gujarat), AGR-2 Farm Mechanization (Gujarat non-SC/ST), Jharkhand Migrant Labourers Rehabilitation (accident relief Rs 1–1.5L), Mukhyamantri Jan-Van (Jharkhand per-plant incentives), Mukhyamantri Nijee Nalkup (Bihar borewell Rs 600–900/m + pump). New state coverage: Gujarat.
- Generator validation caught `benefit_type: stipend` (not in `opportunity_benefits_benefit_type_check`; correct value `stipend_support`) before any SQL was emitted.
- 1 new bank mapping (migrant worker registration); `land_record_verified` reused from Batch 4. Apply order: `20261209191000_rule_field_mappings_v9.sql` → `20261209192000_source_registry_batch7.sql` → `20261209193000_batch7_catalog_expansion.sql`. Personas: `batch7-personas.test.ts` (17 cases). **Applied and verified live 2026-12-09: 242 schemes.**

## 29. Batch 10 executed (2026-12-09, pending remote apply)

- Mega-batch attempt within the consolidated cadence, seed `supabase/seed/mvp/batch10-catalog.json`: 9 records — PM-KISAN, PMFBY, general Kisan Credit Card (all genuinely missing flagships), POCRA Maharashtra, Bihar Rajya Fasal Sahayata, Jharkhand Rajya Fasal Rahat, and Gujarat AGR remainders (on-farm storage, medicinal/aromatic crops, dragon fruit). Honest sizing note: the remaining genuine-parent pool is thinner than 25 — most of the 425 loose candidates are components, training stipends or welfare transfers.
- No new mappings (land_record_verified reused). Registry generator now dedupes against the live registry (verified: PM-KISAN guidelines URL and i-Khedut URL already registered, correctly skipped — expected delta +5). Apply order: `20261209212000_source_registry_batch10.sql` → `20261209213000_batch10_catalog_expansion.sql`. Personas: `batch10-personas.test.ts` (16 cases). **Applied live 2026-12-09 after a window_type fix: `seasonal` is not in `opportunity_windows_window_type_check` (12-value allowlist; house convention is `rolling`, incl. the identical DBT-portal label on an existing record) — generator now validates window_type as check #7, negative-tested. Final state: 258 schemes, 313 pack rows, 1,049 registry rows. Design-token failure in the dashboard stale banner (raw amber classes, pre-existing) fixed with wait-tone tokens; full suite 1,418/1,418.**

## 25. Stale-queue refresh round 1 (2026-12-09, pending remote apply)

- Web-verified 3 of 8 targeted stale actives (search backend returned empty for the rest — deferred to round 2: Dairy Sahakar, PM-MKSSY, Export Promotion Mission, NSTFDC Term Loan, India Post Franchise). Seed `supabase/seed/mvp/stale-refresh-round1.json`: SFURTI active→pending_renewal (closed to new proposals since 31.03.2026, no 2026-31 continuation published), PMS stays active + interim-extension/Udyam-Assist window note (Rs 65cr BE 2026-27, guidelines amended 07.09.2026), ZED active→pending_renewal (financial support validity ended 31.03.2026, certifications continue).
- Pre-checked correction feasibility live: all 3 current versions completeness=1 with valid primaries (guideline + registry + anchor), so corrections pass invariants.
- Apply: `20261209200000_stale_refresh_round1.sql` (single file). **Applied and verified live 2026-12-09: SFURTI + ZED now pending_renewal with window notes, PMS active with interim-extension note; map regenerated (242 schemes, 109 stale). Generator hardened afterwards: argument order recognised by extension (either order works) and missing slugs now raise exception instead of warning-and-skip.**

## 26. Stale-queue refresh round 2 (2026-12-09, pending remote apply)

- Note-only refreshes (statuses unchanged, verified live on official portals 2026-12-09): India Post Franchise Outlet + Postal Agent (franchise page current, updated 30.11.2026), NSTFDC Term Loan (listed among current lending schemes), Dairy Sahakar (NCDC dairy channel listed current; terms to confirm). Pre-checked live: all 4 current versions completeness=1 with valid primaries.
- Deferred (official pages unreachable this round — search backend empty, portals 403/transport): PM-MKSSY, Export Promotion Mission, Credit Enhancement Guarantee for SCs, Railways-DPIIT procurement. Retry next round; do not guess statuses.
- Apply: `20261209201000_stale_refresh_round2.sql` (single file, generator now fails loud on missing slugs). **Applied and verified live 2026-12-09 (all 4 v2, active).** Content fix in round 3 (`20261209202000_stale_refresh_round3.sql`, pending): postal-agent note no longer cites the franchise page — agents are appointed through divisional offices, a separate arrangement from franchise outlets.

## 24. Batch 8 executed (2026-12-09, pending remote apply)

- Long-tail state batch, seed `supabase/seed/mvp/batch8-catalog.json`: 8 new records — Gujarat Divyangjan Term Loan (PwD 40%+, Rs 50k–1L @6%), Gujarat ST Vehicle-Loan Interest Subsidy (6%, loans Rs 5–20L), Gujarat Planting Material Assistance (up to 90%), Bihar Kufri Chipsona potato seed (Rs 93,863/ha), MP Murrah Bull Subsidy (75% of Rs 62k), TN Amma Two Wheeler (women 18–40, 50% ≤Rs 25k), MP Tourism distant-area additional subsidy (+5%, no cap), Gujarat Fruit Crop Expansion (per-ha assistance). New state coverage: Gujarat (already Batch 7), Tamil Nadu, Madhya Pradesh.
- 2 new bank mappings (cattle breeder, tourism project); `land_record_verified` and `driving_license_verified` reused. Apply order: `20261209194000_rule_field_mappings_v10.sql` → `20261209195000_source_registry_batch8.sql` → `20261209196000_batch8_catalog_expansion.sql`. Personas: `batch8-personas.test.ts` (19 cases). Expected deltas: +8 schemes (242), +19 pack rows, +2 mappings (584), +7 registry rows (two Gujarat schemes share the i-Khedut primary URL).

## 27. Discovered-browse surface (2026-12-09)

- Public `/schemes/discovered` (+ `/[slug]` detail) renders the myScheme staging mirror server-side via the service-role client — staging RLS stays reviewer-only, no policy loosened, no browser ever queries staging tables directly.
- Trust separation is structural: every card/detail carries "Unverified listing", hero + detail disclaimers state no eligibility verdict and not-a-recommendation, curated duplicates (name-token overlap ≥0.78 vs the 242) are excluded so the same scheme never appears on both surfaces, and no money tiles/verdict bands from the curated design system are reused.
- Search (name), level filter (Central/State/State-UT), 48/page pagination against the exact staging count (4,771). Detail shows source text (benefits/eligibility/exclusions/documents/FAQs) with myScheme provenance link. Linked from the curated catalog hero. Matcher + pages smoke-tested; matcher tests in `src/lib/discovered/__tests__/`.

## 28. Batch 9 executed (2026-12-09, pending remote apply)

- Gujarat AGR long-tail batch, seed `supabase/seed/mvp/batch9-catalog.json`: 7 new records — Spice Crop Area Expansion (40% ≤Rs 12,000/ha), Cattleshed Assistance SC (≤Rs 30,000), Power-Driven Chaff Cutter (75% ≤Rs 18,000; SC/ST variants collapsed), Protected Cultivation (mulching/nursery/polyhouse norms), Floriculture Planting (per-ha rates), Vegetable Mandap (50% general / 75% SC-ST), Hybrid Seed Vegetable Expansion (40% ≤Rs 20,000/ha). All primaries are the i-Khedut portal with scheme-specific anchors (one unique registry URL).
- No new mappings (land_record_verified reused from Batch 4). Apply order: `20261209210000_source_registry_batch9.sql` → `20261209211000_batch9_catalog_expansion.sql` (expected deltas: +7 schemes (249), +9 pack rows, +1 registry row). Personas: `batch9-personas.test.ts` (12 cases). **Applied and verified live 2026-12-09: 249 schemes, 300 pack rows, registry +0 (i-Khedut URL already registered by Batch 8 — registry prediction fixed to dedupe against live).**

## 30. Entity-legacy audit + Batch 11 executed (2026-12-09, pending remote apply)

- Catalog-wide entity_type audit (all 258 records, 19 clauses, tree-walk): one remaining derivation-broken case — Jharkhand Gram Gadi `private_limited` canonical value. Fix committed `5213fa9`, file `20261209204000_entity_legacy_fix2.sql` (pending apply). CEG-SC/Railways `entity_form_eligible` hits are bank checks, not this bug.
- Batch 11 mega-batch, seed `supabase/seed/mvp/batch11-catalog.json`: 14 records — Odisha Buffalo Entrepreneurship + farm-pond fish input assistance, Karnataka LIDKAR Charmashilpa + Direct Loan, Uttarakhand beekeeping/Bakri Palan/Bhed Palan/vermicompost, Goa 25% self-employed subsidy + Tribal Employment Generation, Rajasthan Gadiya Lohar grant, Haryana HSFDC dairy, Chhattisgarh E-Rickshaw Sahayata, central ASIIM. First coverage: Odisha, Karnataka, Uttarakhand, Goa, Rajasthan, Haryana, Chhattisgarh. Skipped: AP hank-yarn and Odisha Hathkargha (benefit amounts absent in source), Uttarakhand Community Food Processing Centre (fee-based facility, not a subsidy).
- 10 new bank mappings (`20261209214000_rule_field_mappings_v11.sql`, 594 total). Consolidated apply sitting order: `20261209202000_stale_refresh_round3.sql` (postal-agent note, still pending) → `20261209204000_entity_legacy_fix2.sql` → `20261209214000_rule_field_mappings_v11.sql` → `20261209215000_source_registry_batch11.sql` (+10 rows expected) → `20261209216000_batch11_catalog_expansion.sql` (+14 schemes → 272, +28 pack rows). Personas: `batch11-personas.test.ts` (27 cases). **Applied and verified live 2026-12-09 (4 files — round3 was already applied earlier; my apply list carried a stale entry): 272 schemes, 594 mappings, 1,059 registry rows, 341 pack rows. Map regenerated at 272: 1,040 criteria, 447 (43%) Stage 1–8-decidable, 50 fully decidable.**
- Stale round-3 retries (PM-MKSSY, Export Promotion Mission, CEG-SC, Railways-DPIIT) attempted again 2026-12-09: search backend empty, both official portals transport-error — left unchanged, documented, not guessed.

## 31. Stale-queue refresh round 4 (2026-12-09, pending remote apply)

- 10 note-only corrections verified on official portals 2026-12-09 (statuses unchanged), seed `supabase/seed/mvp/stale-refresh-round4.json`, apply `20261209217000_stale_refresh_round4.sql`: EPCG + IEC (DGFT homepage live; EPCG modules migrating to new e-platform; IEC deactivation notice for non-updated IECs), **Export Promotion Mission resolved** (DGFT homepage features EPM as NEW with NIRYAT PROTSAHAN + NIRYAT DISHA — ends the round-2/3 deferral), SEZ unit approvals, DLI (Design Infrastructure Support invitations current; original window ran from 01.01.2022 — confirm open track), MSME Innovative (Idea Hackathon 6.0), ASPIRE (new LBI applications invited), BIRAC-BIPP (site updated 02.12.2026, thrice-yearly calls), CPDS (page updated 17.11.2026, revised 2026), NIDHI-CoE (current programme listing).
- Deferred this round (shell/thin portal responses): PMJVM, VCF-ST, NMDFC Virasat, GeM Startup Runway. Still unreachable: PM-MKSSY, CEG-SC, Railways-DPIIT. Search backend returned empty for all queries — verification was portal-direct via webfetch only. **Applied and verified live 2026-12-09: 10/10 re-verified, all still active, zero status keys; map regenerated — stale queue 105 → 95, fresh 124.**

## 32. Stale-queue refresh round 5 (2026-12-09, pending remote apply)

- 6 note-only corrections verified on official portals 2026-12-09 (statuses unchanged), seed `supabase/seed/mvp/stale-refresh-round5.json`, apply `20261209218000_stale_refresh_round5.sql`: BIS hallmarking (amendments through 02.11.2026; instant/free/lifetime jeweller registration via NSWS), BIS CRS (portal live, 2018 Regulations), BIS FMCS (current BIS conformity-assessment menu), iDEX Open Challenge (site updated 09.12.2026; listings dynamic), NIDHI-SSP (current NIDHI listing, up to Rs 100L/startup via TBIs), BIRAC BIG (site updated 02.12.2026; Rs 50L/18mo, Jan/Jul calls).
- Deferred (transport errors or shell-only portal responses): CPCB E-waste EPR, FSSAI registration, SAMRIDH, PARIVESH, NHDP skill, PMJVM, VCF-ST, NMDFC Virasat, GeM Runway, PM-MKSSY, CEG-SC, Railways-DPIIT. **Applied and verified live 2026-12-09: 6/6 re-verified (Claude-side map regen at 272 confirms stale 89).**

## 33. Stale-queue refresh round 6 (2026-12-09, pending remote apply)

- 8 corrections, seed `supabase/seed/mvp/stale-refresh-round6.json`, apply `20261209219000_stale_refresh_round6.sql` — the first round carrying status changes. Culture family (pages updated 09.12.2026): Allied Cultural Activities, CFPG and Building Grants note-only. **Four wrongly-closed records corrected to active:** International Cooperation Scheme (applications invited for 01.11–31.12.2026 trade fairs/conferences), SCLCSS (portal live, disbursements through FY2024-25), Cultural Organizations with National Presence (2026-27 applications invited), National SC-ST Hub (portal updated 09.12.2026, FY2026-27 BAP open). DCIS closure confirmed note-only (rounds ended 2023, all tranches cleared banner).
- Deferred: Tagore Cultural Complexes (404 at both ministry URL patterns — moved/discontinued, not guessed), AYUSH infra (transport), IITF-2026 PMS (shell), DSIR PRISM (403). **Applied and verified live 2026-12-09: 8/8, stale 89→81, active 224→228, closed 22→18 (Claude-side regen at `1eca17d`).**

## 34. Stale-queue refresh round 7 (2026-12-09, pending remote apply)

- Closed-record audit: all 18 closed records checked against primary portals (pulled live from PostgREST via source_registry). 5 corrections in `supabase/seed/mvp/stale-refresh-round7.json`, apply `20261209220000_stale_refresh_round7.sql`. **Three more wrongly-closed → active:** APEDA BHARATI (2026 challenge Top-100 cohort), PLI Textiles new applicants (Round 4 window open 01.11–31.12.2026), Coal Gasification incentive (Rs 37,500cr scheme Round 3 opening; Round III LoAs 03.12.2026). **Two closed confirmed (note-only):** Specialty Steel PLI (PLI 1.1 MoUs Mar 2025, no new window), Auto PLI (portal current for beneficiaries, no new window). Cumulative wrongly-closed found: 7 of 18 audited (rounds 6–7).
- Deferred unaudited (12): Bulk Drugs PLI, Medical Devices PLI, Medical Device Parks (pharmaceuticals.gov.in transport error), Telecom PLI (transport), Drone PLI, MAI + TIES (commerce.gov.in 403), SISFS (shell), AYUSH infra (transport), IITF-2026 PMS (shell), DSIR PRISM (403), Tagore Cultural Complexes (404s, from round 6). Plus DCIS confirmed closed round 6. **Applied and verified live 2026-12-09: 5/5 re-verified, flips landed active; stale 81→79 (three targets were amber, not stale — pick targets from the stale list), committed `cff60fd`. Cumulative wrongly-closed: 7 of 22 original closed records (32%).**

## 35. Stale-queue refresh round 8 (2026-12-09, pending remote apply)

- Stale-first tranche (all four targets from the >60d list), seed `supabase/seed/mvp/stale-refresh-round8.json`, apply `20261209221000_stale_refresh_round8.sql`: NIDHI PRAYAS 2.0 (Rs 20L/40L prototype funding, page updated 20.05.2026), BIRAC BioNEST (74 incubators, site updated 02.12.2026), DST NIDHI-TBI (startups apply directly to listed TBIs), Atal Incubation Centres (72 AICs listed; homepage banners application portals not currently open — recorded honestly, existing AICs continue).
- Closed-audit retries failed on portal access again (pharma transport, commerce 403, DSIR 403, SISFS/AYUSH/IITF shells-or-transport): 12 closed records remain unaudited (Bulk Drugs PLI, Medical Devices PLI, Medical Device Parks, Telecom PLI, Drone PLI, MAI, TIES, SISFS, AYUSH infra, IITF-2026 PMS, PRISM, TCC). None guessed. **Applied and verified live 2026-12-09: 4/4, stale 79→75 exactly (all targets 91d stale) — committed `b824385`; fresh now outnumbers stale 147:75.**

## 36. Stale-queue refresh round 9 (2026-12-09, pending remote apply)

- 4 stale-first note-only corrections, seed `supabase/seed/mvp/stale-refresh-round9.json`, apply `20261209222000_stale_refresh_round9.sql`: Legal Metrology PCR Rule 27 + Importer Reg. Sec. 19 (lm.doca.gov.in portals live Dec 2026), MSME Competitive LEAN (portal live, 71,300 units registered), TEC testing/certification reimbursement (page updated 09.12.2026; 75%/60%/50% reimbursements, revenue/funding caps).
- Deferred: LM Model Approval (404 at recorded path), NSIC Consortia (403), MoFPI CEFPPC/APC pages (404s), MSE-CDP (transport). Closed-record audit still blocked on the same 12 portals (round 8 list); search backend still empty. **Applied and verified live 2026-12-09: 4/4, stale 75→71 exact — committed `187944c`.**

## 37. Stale-queue refresh round 10 (2026-12-09, pending remote apply; Firecrawl-assisted)

- 8 corrections, seed `supabase/seed/mvp/stale-refresh-round10.json`, apply `20261209223000_stale_refresh_round10.sql`. Key discovery: Department of Pharmaceuticals moved to **pharma-dept.gov.in** (old domain DNS dead — the round 7-8 blocks). **Two more wrongly-closed → active:** Bulk Drugs PLI (application invitations through 19.02.2026 + May 2026 corrigendum), Medical Devices PLI (revised guidelines 10.11.2026 + live application link). **Three closed confirmed note-only:** Medical Device Parks (state-approval scheme, 2022), MAI + TIES (FY22-26 guidelines; successor interventions under EPM per PIB 18.11.2026). **Stale actives refreshed:** PMJVM + VCF-ST (tribal.gov.in current programmes, scraped via Firecrawl), PM-MKSSY (DoF homepage links pmmkssy.dof.gov.in).
- EPM itself was Cabinet-approved 12.11.2025 (Rs 25,060cr, FY26-31) with Niryat Disha guidelines amended 17.11.2026 (PIB 2337815) — round-4 note stands, still fresh.
- Deferred: PRISM (JS-only page via Firecrawl too), Telecom PLI, Drone PLI, SISFS, AYUSH infra, IITF, TCC, CPCB EPR, FSSAI, PARIVESH, NHDP, SAMRIDH, GeM Runway, CEG-SC, Railways-DPIIT, NMDFC Virasat, NSTFDC-TRIFED artisan. Firecrawl credits: 679 → ~660 (used 333/1000 cycle incl. prior). **Applied and verified live 2026-12-09: 8/8, active 231→233, closed 15→13, stale 71→67 (Device Parks was the 4th stale) — committed `cba5688`. Cumulative wrongly-closed: 9 of 22 (41%).**

## 38. Stale-queue refresh round 11 (2026-12-09, pending remote apply; Firecrawl-assisted)

- 6 corrections, seed `supabase/seed/mvp/stale-refresh-round11.json`, apply `20261209224000_stale_refresh_round11.sql`. **Closed audit completed except IITF + PRISM:** AYUSH CSSS hospitals **closed → active** (scheme listed on anudan.ayush.gov.in grants portal; old ngo.ayush.gov.in DNS dead — second domain-move recovery). Confirmed closed note-only: SISFS (final extended deadline 31.05.2026, selection by 30.06.2026), Telecom PLI (amendments through Oct 2025, disbursement admin only), Drone PLI (MoCA page = Apr 2024 guidelines PDF only). Stale actives refreshed: FSSAI registration, TCC (correct ministry URL found via search — the round-6 404s were a missing `-tcc` suffix).
- Targets band-checked against the live map before predicting: 4 stale (AYUSH, SISFS, FSSAI, TCC) + 2 amber at 52d (Telecom, Drone). Expected: stale 67→63, active 233→234, closed 13→12.
- Still deferred: IITF-2026 PMS (JS events page), PRISM (JS-only), CPCB EPR (SSL error even via Firecrawl), PARIVESH + NHDP (unreachable), plus earlier list (CEG-SC, Railways-DPIIT, GeM Runway, NMDFC Virasat, NSTFDC-TRIFED artisan, SAMRIDH, FSSAI done this round). Firecrawl cycle usage 350/1000. **Applied and verified live 2026-12-09: stale 67→63 exact, AYUSH active, committed `7bc36e0`. Closed audit now complete except IITF + PRISM (both JS-only); cumulative wrongly-closed 10 of 22 (45%).**
- Drone PLI slug rename prepared (`20261209225000_rename_drone_pli_slug.sql`, pending apply): `moca-production-linked-incentive-drones-components-closed` → `...-components` (status-in-slug trap; all FKs are by uuid, no code references the old slug; historical evidence docs/seeds left untouched). Bundle with the next apply sitting; public URL changes with it. **Round 11 applied and verified live 2026-12-09: stale 67→63 exact (4 stale/2 amber split confirmed), AYUSH active — committed `7bc36e0`.**

## 39. Stale-queue refresh round 12 (2026-12-09, pending remote apply; Firecrawl-assisted)

- 3 stale-first note-only corrections (all 91d cohort), seed `supabase/seed/mvp/stale-refresh-round12.json`, apply `20261209226000_stale_refresh_round12.sql`: MSME Technology Centres (18 TCs, AR 2024-25 on dcmsme.gov.in), Startup India MAARG (portal live with cohort routes), MoFPI CEFPPC (site moved to /schemes/ paths; Jan-2025 guidelines + Jul-2026 project status; 35%/50% up to Rs 5cr). Bundle with drone slug rename `20261209225000` in the same sitting (rename first, then round 12 — slugs in round 12 don't touch the drone record). Expected: stale 63→60, counts unchanged.
- Deferred: CEG-SC (503 maintenance), Railways-DPIIT (IREPS generic, no DPIIT content), NMDFC Virasat + SAMRIDH (nav-only listings — held to body-evidence standard), NSTFDC-TRIFED artisan (all engines fail), CPCB EPR (TLS cert error), MoFPI APC (JS-only new page), MSE-CDP (transport), NER Promotion (login-only). Firecrawl cycle: 362/1000 used. **Applied and verified live 2026-12-09: stale 63→60 exact; slug rename landed, zero `-closed` slugs remain — committed `8401a07`. Redirect for the old drone URL added in `next.config.ts` (commit `8be3dc6`).**

## 40. Stale-queue refresh round 13 (2026-12-09, pending remote apply; Firecrawl-assisted)

- 13 note-only corrections (all 91-day stale cohort; slugs verified against the live map before generation), seed `supabase/seed/mvp/stale-refresh-round13.json`, apply `20261209227000_stale_refresh_round13.sql`: **SMDI family (5)** — Jun–Jul 2026 proposal calls + Feb/Oct 2026 guideline modifications on pharma-dept.gov.in schemes index; **PRIP Component A** (gazette 01.10.2025 + PRIP portal); **PLI 2.0 IT Hardware** (Round-IV releases through 23.01.2026); **PM Viksit Bharat Rozgar A+B** (EPFO scheme page: Part A up to Rs 15,000 first-timer incentive, Part B Rs 1,000–3,000/month employer incentive); **TEAM** (RAMP, Rs 277.35cr 2024-27, ONDC onboarding); **Public Procurement Policy** (dashboard live); **Performance & Credit Rating**; **MSE-CDP** (non-www host works; www has TLS error). Expected: stale 60→47.
- Deferred: CEG-SC (Feb-2024 PIB only; ministry page 503), Railways-DPIIT, NMDFC Virasat, SAMRIDH, NSTFDC-TRIFED, CPCB EPR (TLS), APC (JS-only), NER Promotion, PAN/TAN, SPICe+, TIDE 2.0, GENESIS, IN-SPACe, Investor Connect. **Applied and verified live 2026-12-09: 13/13 stale, stale 60→47 exact — committed `ccfa4b5`.**

## 41. Stale-queue refresh round 14 (2026-12-09, pending remote apply; Firecrawl-assisted)

- 6 note-only corrections (91-day cohort, slugs map-verified), seed `supabase/seed/mvp/stale-refresh-round14.json`, apply `20261209228000_stale_refresh_round14.sql`: **Shipbuilding family (4)** — Cabinet approvals 24.09.2025; DG Shipping portal (SBFAS contracts 24.09.2025–31.03.2036, greenfield SPV registration live, (c) 2026); SbDS risk-coverage guidelines on shipmin.gov.in dated 26.12.2025. **MSE GIFT** (RAMP interest-subvention page with live counters; Rs 478cr/4yr). **GST registration** (portal links live). Expected: stale 47→41.
- Deferred: ESIC (502), Coir Vikas (tunnel fail), EPFO employer reg, plus standing blocked list. Firecrawl cycle ~375+/1000. **Applied and verified live 2026-12-09: 6/6 at 91d, stale 47→41 exact — committed `592c4e1`.**

## 42. Stale-queue refresh round 15 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Deliberate amber-edge tranche: 4 note-only corrections, seed `supabase/seed/mvp/stale-refresh-round15.json`, apply `20261209229000_stale_refresh_round15.sql`. Amber at 52d refreshed before crossing: **BIRAC SBIRI** (three CFPs/year on birac.nic.in), **PLI Pharmaceuticals** (corrigendum 30.10.2026 on pharma-dept index), **PRIP Component B** (PRIP gazette Oct 2025 + portal). Stale retry cleared: **NMDFC Virasat** (official subpage body renders: Term Loan component for minority artisans, working+fixed capital via SCAs). Expected: stale 41→40, amber 44→41 (three amber drained pre-crossing).
- Deferred again: CEG-SC (Feb-2024 PIB only, page 503), Railways-DPIIT (no official DPIIT-startup evidence found), SAMRIDH (SPA/nav-only), NSTFDC-TRIFED, CPCB EPR (TLS), APC (JS-only), NER Promotion, IITF, PRISM. Firecrawl cycle 396/1000. **Applied and verified live 2026-12-09: stale 41→40, amber 44→41 exact (Virasat 91d; SBIRI/PLI-Pharma/PRIP-B 52d) — committed `e06c23d`.**

## 43. Stale-queue refresh round 16 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Amber-edge BIRAC tranche: 3 corrections, seed `supabase/seed/mvp/stale-refresh-round16.json`, apply `20261209231000_stale_refresh_round16.sql`. **SEED Fund paused → active** (up to Rs 30L equity via BioNEST partners receiving Rs 200L/cycle grant-in-aid — operating partner route). **PACE paused → active** (two CFP rounds/year stated on page; AIR grants to Rs 50L). **E-YUVA note-only, paused retained** (page current, fellows lists, but call evidence thinner). Expected: amber 41→38, active 234→236, paused 18→16, stale stays 40.
- Deferred: LEAP Fund (empty page scrape), CEG-SC (503 again), SAMRIDH, Railways-DPIIT, NSTFDC-TRIFED, CPCB EPR, APC, NER Promotion, IITF, PRISM. **Applied and verified live 2026-12-09: amber 41→38, active 234→236, paused 18→16 exact — committed `2d0fb6d`.**

## 44. Stale-queue refresh round 17 (2026-12-09, pending remote apply; Firecrawl-assisted)

- **Paused-status audit** (16 paused; 3 fresh excluded). 6 corrections, seed `supabase/seed/mvp/stale-refresh-round17.json`, apply `20261209233000_stale_refresh_round17.sql`. **Five paused → active flips:** BIRAC AcE (operating FoF with funded-startup registry), MoFPI Cold Chain (409 approved projects to Jun 2026, status Oct 2026), RPTUAS (guidelines Mar 2024 + modification Mar 2026), National Startup Awards (NSA 6.0 launched 27.10.2026, PIB), GREAT (24 startups approved, Rs 50L/proposal max). **APC note-only** (PMKSY umbrella confirms continuation; 35%/50% to Rs 10cr). Expected: stale 40→37 (Cold Chain, APC, Awards were stale), amber 38→35 (AcE 46d, GREAT + RPTUAS 52d), active 236→241, paused 16→11.
- Paused audit tally so far: wrongly-paused found 2/3 (r16 BIRAC) + 5/~9 audited here. Deferred paused: LEAP, SITARE (empty renders), C2S, DRDO TDF, GREAT done, ADITI (tunnel), CBG-BAM, RKVY SAMRIDDHI + NAVODAYA (not attempted), E-YUVA (note-only r16, stays paused). **Applied and verified live 2026-12-09: stale 40→37, amber 38→35, active 236→241, paused 16→11 exact — committed `4f0d407`. Cumulative wrongly-paused: 7 of 10 audited (70%).**

## 45. Stale-queue refresh round 18 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Paused audit continues: 2 amber-edge flips, seed `supabase/seed/mvp/stale-refresh-round18.json`, apply `20261209235000_stale_refresh_round18.sql`. **LEAP Fund paused → active** (birac.nic.in via direct fetch after Firecrawl returned empty: 6 partners, 47 startups, Rs 30cr equity, Rs 500L/cycle partner grant-in-aid). **Chips to Startup paused → active** (PIB 18.01.2026: ~400 organisations incl. 305 academic institutions; Rs 250cr/5yr; c2s.gov.in live). Expected: amber 35→33, active 241→243, paused 11→9, stale stays 37.
- Deferred paused: SITARE (no standalone current page; appears folded into E-YUVA), DRDO TDF (drdo.gov.in tunnel failures both fetch paths; startups-support page located via map but unscrapeable), ADITI (tunnel), CBG-BAM, RKVY SAMRIDDHI + NAVODAYA (not attempted). Paused tally: 9 of 12 audited wrongly paused (75%). **Applied and verified live 2026-12-09: amber 35→33, active 241→243, paused 11→9 exact — committed `fb91fdd`.**

## 46. Stale-queue refresh round 19 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Paused audit completed except TDF/ADITI: 4 corrections, seed `supabase/seed/mvp/stale-refresh-round19.json`, apply `20261209237000_stale_refresh_round19.sql`. **CBG-BAM paused → active** (bam.eil.co.in portal + revised guidelines). **RKVY SAMRIDDHI + NAVODAYA paused → active** (MANAGE-CIA PM-RKVY page lists seed-stage funding and orientation components executing). **SITARE confirmed paused** (only CFP ended 31.03.2022; no successor call). Expected: stale 37→35, amber 33→31, active 243→246, paused 9→6.
- Paused audit final tally: **12 of 14 audited were live (86%)**; confirmed-paused among audited: E-YUVA (thinner evidence, r16), SITARE. Unaudited: DRDO TDF, iDEX ADITI (tunnel-blocked). Fresh-verified paused untouched: Bihar Laghu Udyami, MMUY. **Applied and verified live 2026-12-09: stale 37→35, amber 33→31, active 243→246, paused 9→6 exact — committed `fce933b`.**

## 47. Stale-queue refresh round 20 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Confirming round for the last four never-audited paused records. **MMUY Bihar paused → active**: Moneycontrol 2026 reported registration opening (up to Rs 10L, 50% subsidy, zero-interest; applications to 15 Mar 2026) + multiple 2026-27 notices; official portal TLS-blocked on both fetch paths (flip rests on dated 2026 reporting — recorded in-note). **Bihar Laghu Udyami note-only, paused retained**: only 2026 secondary guides; portal TLS-blocked. **DRDO TDF + iDEX ADITI deferred**: TDF newest official evidence PIB Jul 2024 (77 projects/Rs 300cr+), tdf.drdo.gov.in tunnel-fails; ADITI official site tunnel-fails, signals third-party only. Seed `supabase/seed/mvp/stale-refresh-round20.json`, apply `20261209238000_stale_refresh_round20.sql`. Expected: active 246→247, paused 6→5, freshness bands unchanged (both targets were fresh).
- Paused audit closure: of 16 original paused — 13 flipped live (SEED, PACE, AcE, LEAP, Cold Chain, RPTUAS, NSA, GREAT, C2S, CBG-BAM, SAMRIDDHI, NAVODAYA, MMUY), 2 confirmed paused (E-YUVA, SITARE), 1 note-only retained (Laghu Udyami), 2 unaudited-blocked (TDF, ADITI). Combined with closed audit: 23 schemes restored to visibility (10 closed + 13 paused). **Applied and verified live 2026-12-09: active 246→247, paused 6→5 exact — committed `a86d0ab`. Paused audit closed: 5 remain (E-YUVA, SITARE, Laghu confirmed/retained; TDF, ADITI unaudited-blocked).**

## 49. Stale-queue refresh round 22 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Amber-edge tranche: 5 note-only corrections (all 52d), seed `supabase/seed/mvp/stale-refresh-round22.json`, apply `20261209242000_stale_refresh_round22.sql`: **PMKVY 4.0** (Skill India Digital landing + SOPs), **PM-NAPS** (NSDC page: 50k+ employers, 700+ courses), **MSME Samadhaan** (portal live via direct fetch, 2,56,892 applications; new filings now routed to ODR portal), **Udyam Registration** (portal live), **PLI Textiles existing-participant track** (Round 4 window open to 31.12.2026 incl. 17 added HSN codes for existing companies). Expected: amber 29→24, stale stays 33.
- Deferred: EPFO/ESIC employer registrations, NSFDC credit, AgriSURE/AVCF, CPCB plastic EPR (TLS), ADEETIE, Quantum Mission, NHDP marketing, SVEP, TDB, MAHIR (closed amber), foreign-films incentive, shop-establishment records (45d — next cohort), standing blocked list. **Applied and verified live 2026-12-09: amber 29→24 exact (all 5 at 52d) — committed `30054a0`. Freshness 215/272 (79%).**

## 50. Stale-queue refresh round 23 (2026-12-09, pending remote apply; Firecrawl-assisted)

- Amber-edge tranche: 4 note-only corrections (all 52d), seed `supabase/seed/mvp/stale-refresh-round23.json`, apply `20261209244000_stale_refresh_round23.sql`: **National Quantum Mission** (official portal: Rs 6,003.65cr 2023–31, 4 T-Hubs), **PM E-DRIVE EV charging** (operational guidelines 26.09.2025 + FAQs 23.12.2025 on ministry portal), **SVEP** (PIB 25.07.2026: 4.32L enterprises by Jun 2026), **RoDTEP** (DGFT services listing, round-4 evidence). Expected: amber 24→20, stale stays 33.
- Deferred: ADEETIE (tunnel), AgriSURE/AVCF, CPCB plastic EPR, NHDP marketing, NSFDC, PM-eBus Sewa, foreign-films incentive, MAHIR, shop-establishment 45d cohort (5 state records — next round), standing blocked list. **Applied and verified live 2026-12-09: stale 33→23, amber 20→16, fresh 233/272 (86%) exact — committed `debcfef`.**

## 52. Stale-queue refresh round 25 — final sweep (2026-12-09, pending remote apply; Firecrawl-assisted)

- 4 note-only corrections, seed `supabase/seed/mvp/stale-refresh-round25.json`, apply `20261209247000_stale_refresh_round25.sql`: **Bharat Startup Grand Challenge** (official page body renders; launched 16.01.2025), **Incredible India B&B/Homestay classification** (NIDHI+ guidelines list), **ADEETIE** (PIB 15.07.2025: Rs 1,000cr, 5%/3% subvention, portal launched; amber-edge), **Foreign-films incentive** (India Cine Hub revised guidelines Jan 2025 + availed-projects listing; amber-edge). Expected: stale 23→21, amber 16→14 (fresh 227/272 = 83%).
- Deferred after genuine attempts: Coir Vikas (bad gateway), LM Model Approval (emaap all-engines-fail), ESIC (502), NSFDC (bad gateway), shop-establishment ×5 (state portals tunnel-fail), defence-MSME scheme (no official page found), AVCF/IN-SPACe seed fund (not attempted), MAHIR (PIB PDF unsupported), TIDE dup amber record, plus standing blocked list (CEG-SC, Railways, CPCB×2, PARIVESH, NHDP×2, SAMRIDH, TIDE×1, GENESIS, GeM, Investor Connect, DPIIT Recognition, CGSS, FoF 2.0, NER Promotion, IITF, PRISM, NSTFDC-TRIFED, TDF, ADITI). **Applied and verified live 2026-12-09: stale 23→21, amber 16→14 exact — committed `2053efc`. Fresh 237/272 (87%).**

## 53. Stale-queue refresh round 26 — blocked-tail retry sweep (2026-12-09, pending remote apply; Firecrawl-assisted)

- 11 corrections (6 stale + 5 amber-edge), seed `supabase/seed/mvp/stale-refresh-round26.json`, apply `20261209248000_stale_refresh_round26.sql`. **DRDO TDF paused → active** (PIB 24.09.2026 first high-value agreement under Rs 500cr corpus). **MAHIR closed → active** (mission period 2023-24 to 2027-28 per PIB launch). **ADITI note-only, paused retained** (DDP page: Rs 750cr scheme period 2023-24 to 2025-26 just ended; 2.0 unconfirmed officially). **IITF closed confirmed** (45th IITF concluded 27.11.2026, PIB). Refreshed: PARIVESH (cpc subdomain live), NHDP skill + marketing (PIB Mar 2026), GeM Runway (marketplace v2.0 live), IN-SPACe Seed Fund (results announced, regular AOs), Coir Vikas (PIB Oct 2026), NSFDC credit (PIB Jul 2026 impact study). Expected: stale 21→15, amber 14→9, active 247→249, paused 5→4, closed 12→11.
- Still deferred after genuine retries: CEG-SC (CloudFront geo-403 + 503; Feb-2024 PIB newest), SAMRIDH (newest official Sep-2024), Railways-DPIIT, CPCB×2 (TLS), TIDE×2/GENESIS/DPIIT-Recognition/CGSS/FoF/InvestorConnect (JS shells ncgtc 404), LM Model (emaap fails), ESIC (502), shop-est×5, AVCF, defence-MSME scheme, NER Promotion, NSTFDC-TRIFED, PRISM. Remaining aging after r26: 15 stale + 9 amber = 24 records, overwhelmingly portal-blocked. Firecrawl cycle 575/1000.
- **Final coverage accounting (2026-12-09):** freshness rounds 1–25 take stale 112→21 and amber 53→14 expected (fresh 31%→83%); status audits closed (10/22 wrong) and paused (13/16 wrong) complete except TDF/ADITI/IITF/PRISM blocked; 23 schemes restored to visibility. Remaining due overall: ~35 aging records (majority portal-blocked, retry as they recover), expansion Batch 12+ long-tail (untouched states), freshness automation build, discovered-surface dashboard integration, M2 reference data, signed-in E2E. Firecrawl cycle 540/1000 used. **Applied and verified live 2026-12-09: amber 24→20 exact — committed `30054a0`.**

## 51. Stale-queue refresh round 24 — MEGA-SWEEP (2026-12-09, pending remote apply; Firecrawl-assisted)

- User-directed batching change: instead of 4–6-record family rounds, one consolidated sweep of every reachable remaining stale+amber record. 14 note-only corrections (10 stale + 4 amber-edge), seed `supabase/seed/mvp/stale-refresh-round24.json`, apply `20261209245000_stale_refresh_round24.sql`: ATI (portal live, capital grants), ESDP (FY25-26 EoI + calendar), Tool Rooms dup record (round-12 dcmsme evidence), EPFO employer registration (employer portal live), SPICe+ (MCA incorporation services), PAN/TAN (portal live), NSIC (schemes menu current), SRI Fund (862 beneficiary MSMEs), WEP (platform live), Nandini Sahakar (PIB Jul 2025), NIDHI-EIR (Rs 10k–30k/mo fellowships), AgriSURE (Rs 300cr direct + Rs 450cr FoF AIF), PM-eBus Sewa (PIB Mar 2026 PSM progress), TDB (loan forms + Oct 2026 tenders). Expected: stale 33→23, amber 20→16.
- **Coverage accounting (2026-12-09):** Catalog 272 schemes (187 at session start → +85 published Batches 1–11). Freshness rounds 1–24: stale 112→23 expected after r24, amber 53→16. Status audits complete: closed errors 10/22 recovered, paused errors 13/16 recovered (23 schemes restored total). Remaining due: ~39 stale+amber records (of which ~25 portal-blocked: CEG-SC, Railways, CPCB×2, PARIVESH, NHDP×2, SAMRIDH, TIDE×2, GENESIS, IN-SPACe×2, investor shells, IITF, PRISM, NSTFDC-TRIFED, LM Model, ESIC, NSFDC, ADEETIE, Grand Challenge, foreign-films, defence-MSME scheme, shop-establishment×5, NER, MAHIR), TDF+ADITI paused unaudited, expansion long-tail (untouched states AP/Telangana/Punjab/Himachal/NE + remaining parents), freshness automation (spec only), discovered-surface dashboard integration, M2 reference data, signed-in E2E. Rough completion: onboarding+matching ~90%, catalog expansion ~75%, freshness maintenance ~85% of reachable (blocked tail excluded), audits 95%.

## 48. Stale-queue refresh round 21 (2026-12-09, pending remote apply; Firecrawl-assisted)

- RAMP-sibling + NMDFC tranche: 4 note-only corrections, seed `supabase/seed/mvp/stale-refresh-round21.json`, apply `20261209240000_stale_refresh_round21.sql`. **MSE-ODR** (RAMP page: Rs 189cr/3yr ODR platform for delayed-payment disputes; odr.msme.gov.in live). **MSE-SPICE** (25% brownfield subsidy, project to Rs 50L/subsidy to Rs 12.5L, 11 sectors; dcmsme guidelines). **NMDFC Term Loan** (to Rs 30L projects, 90% to Rs 27L, 6%/8% + 2% women rebate CL-2) + **NMDFC Micro-Finance** (SHG/JLG via SCAs) — amber-edge at 52d. Expected: stale 35→33, amber 31→29.
- Deferred: Startup India family (DPIIT Recognition, CGSS, FoF 2.0, Investor Connect — JS shells/TLS/404 even via Firecrawl; same bar as SAMRIDH), plus standing list (CEG-SC, Railways, NSTFDC-TRIFED, CPCB, NER, PAN/TAN, SPICe+, TIDE, GENESIS, IN-SPACe, NSFDC, ATI, ESDP, SRI, Grand Challenge, WEP, EPFO/ESIC). **Applied and verified live 2026-12-09: stale 63→60 exact, slug rename landed (11 FKs all by id, zero `-closed` slugs remain) — committed `8401a07`. Old drone URL redirect added in `next.config.ts` (`SLUG_REDIRECTS`, 308 for public + dashboard paths) so the pre-rename link resolves instead of 404ing; extend the list on future renames.**

## 54. Freshness automation activated (2026-12-09, pending apply + deploy)

- Diagnosis: the Inngest pipeline pre-existed (src/lib/ingest/functions.ts daily/weekly/monthly crons + Firecrawl refresher, serve route + env keys present) but never kept freshness alive: (1) source_registry.last_checked_at was NULL on all sampled rows; (2) refreshes never touch opportunity_versions.last_verified_at, the date the freshness map reads; (3) the scheduler queued entire cadence buckets every cycle with no due-filter. Live cadence distribution: monthly 540, weekly 436, daily 21, annual 2, quarterly 1 (first 1,000 rows).
- Built: src/lib/ingest/cadence.ts (pure cadence windows + isSourceDue, unknown -> monthly) with 8 unit tests; queueSourcesForCadence now queues only due sources; touchCurrentVersionsForSource bumps last_verified_at on current versions whose PRIMARY source hash is unchanged (idempotent-completed and main unchanged paths; changed content never touches, still review-gated). Full suite 1,454/1,454 + catalog-ingestion-check passes.
- Migration 20261209249000_source_registry_cadence_backfill.sql (pending SQL Editor apply): missing cadence -> monthly, null active -> true, last_checked_at seeded from genuinely verified primary-source version dates (never-verified rows stay NULL = due). Apply order: SQL backfill first (prevents a 1,059-scrape thundering herd on first cron), then deploy code (merge to main) so Inngest registers the new functions; post-deploy check of cron registration in the Inngest dashboard still needed (Vercel CLI token expired).

## 55. Legal/compliance surface (2026-12-11, pending deploy)

- Built the standard website legal set (previously absent): /privacy (DPDP-aligned notice: account/onboarding/analytics data, purposes, processors, retention, erasure rights via support@), /terms (service terms, liability, governing law India), /disclaimer (accuracy limits, not financial advice, unverified-listing warning), /cookies (essential vs analytics table + reset control), /grievance (IT Rules 2021: acknowledge 24h, resolve 15 days; contact support@udyamveda.in - ASSUMED mailbox, confirm/replace), /accessibility (WCAG 2.1 AA statement). Footer Legal column links all six; sitemap STATIC_ROUTES updated.
- Cookie consent: src/lib/consent.ts + banner (Accept analytics / Essential only) + GoogleTagManagerGate - GTM now loads ONLY after accepted consent (was unconditional in root layout); essential auth cookies unaffected; choice persists in localStorage (uv-cookie-consent:v1) and re-openable from /cookies. 4 new consent unit tests; full suite 1,458 pass, build lists all six routes static.
- Pending: merge to main + push for production (same flow as Dec 9); confirm support@udyamveda.in mailbox exists or replace in 5 files (privacy/terms/grievance/cookies/accessibility + banner copy).
