# UdyamVeda — Project Analysis

**Date:** 29 Nov 2026 · **Repo:** `OxAsh11/UdyamVeda` (local: `C:\Users\Ashish Mishra\center-app`) · **Branch:** `area1-onboarding` · **Stack:** Next.js 16.2 (App Router), Supabase (Postgres + Auth + Storage), Inngest, Firecrawl + OpenAI, Vercel

---

## 1. Essence — what UdyamVeda is

A **mobile-first discovery tool for first-time founders in Tier 2/3 India**. A founder answers 8–15 adaptive questions about their business and receives three things:

1. **Registrations/licences they actually need**, in dependency order (Udyam, Shop Act, FSSAI, GST test, etc.).
2. **Schemes they qualify for right now**, sorted into four honest buckets with one realistic rupee figure — never a sum of every scheme's maximum.
3. **A readiness score + document checklist** (what you have, what's missing, how to get it).

The core problem: a first-time founder cannot answer "which registrations, which schemes, am I ready?" without paying an agent/CA. The information exists across 50+ ministries/portals but is split and stale. myScheme's quiz is welfare-oriented (no business questions) and its chatbot gave wrong live status (e.g., claimed SISFS open after it closed 31 May 2026). Registration volume is not the gap — Udyam crossed ~8.9 crore — the gap is what happens *after* registration: credit, schemes, readiness.

## 2. What we intend to achieve

- **Honest, verified, fresh scheme data** as the product's core promise. Every record shows Open/Closed/Pending renewal/Unknown + "last checked" date. 2026 is a renewal year (PMEGP, PMFME, AHIDF uncertain), so freshness is the differentiator.
- **Rules engine decides; LLM only explains.** No eligibility verdict from an LLM. Eligibility is deterministic, auditable, source-anchored.
- **Honest amounts.** One realistic figure after stacking rules and own contribution — own/subsidy/loan as separate lines, never added into one "benefit" number.
- **Status beats breadth.** 20 schemes with correct live status > 200 with stale data.
- **No forced onboarding.** Results are offered, never a gate. Drafts live in the browser until the founder chooses to save.
- **Cost guardrail:** < ₹1 per founder session; no strong-model calls in the founder session; explainer capped ~5 low-cost calls/session, cached.
- **DPDP Act 2023 compliance:** no ID numbers stored (only "has PAN: yes"); sensitive facts only stored with consent; one-tap delete; 24-month staleness flag.

## 3. Target users

**Primary (5 MVP personas):** home/micro food maker (Sunita, pickles, Nagpur); livestock/fish farmer (Rakesh, Gaya); artisan/manufacturer (Imran, Saharanpur); local service/retail (Pooja, Pune); agri value-add/FPO (Ganesh, Latur). Plus 14 test personas (women, SC/ST, ex-serviceman, transgender, aspirational district, helper mode, second unit, decline-everything).

**Secondary:** CSC operators and "helper" relatives filling forms on the founder's phone — same tool, helper-mode copy ("their business").

**Geography:** Central + Maharashtra (home market), Uttar Pradesh, Bihar (largest Tier 2/3 pools), plus Delhi & Jharkhand (added because Shop Act records exist). Each state has one flagship scheme with a different mechanic: CMEGP (subsidy), CM-YUVA (interest-free loan), Mukhyamantri Udyami Yojana (lottery).

## 4. MVP scope

**In scope:** adaptive onboarding (Hindi/Marathi/English); registration/licence roadmap for 5 industry packs; scheme results in 4 buckets with honest amounts + stacking; readiness score + document checklist; ~45 records (15 registrations/licences, 22 Central schemes, 8 state schemes); shareable WhatsApp result page + printable checklist.

**Out of scope:** filing applications on the founder's behalf; storing Aadhaar/PAN; OTP handling; marketplace/AI business planning/assisted filing (long-term); all 28 states; PLI/large-industry schemes (kept in DB but hidden unless entity/size qualifies); GTM tools (plays, campaigns, drawing board) — hidden via flag, not deleted.

**Five MVP packs + Lite:** P1 Food processing & home food; P2 Livestock & fisheries; P3 Agri enterprise & value addition; P4 Small manufacturing, artisans & textiles; P5 Local services & retail; Lite Tech/digital startups (DPIIT test, GENESIS, credit guarantee, 80-IAC). A founder can belong to two packs (merged, de-duped flow).

## 5. How we are building it — architecture

**Stack:** Next.js 16.2 (App Router, `proxy.ts`) · Supabase (Postgres + Auth + Storage + RLS) · Inngest (jobs) · Firecrawl + OpenAI (extraction) · Vercel. ~21,700 lines in `src/`, 183 migrations, 113 seed files, 197 scripts.

**Two halves, one shared catalog:**
- **Offline research half** (strong model + one human reviewer keeps records true): crawl → diff → extract → review → publish.
- **Online founder half** (deterministic engine + cheap LLM for explanations): never calls the strong model.

Everything a founder sees comes from the shared catalog; the reviewer is the only way data enters it.

**Core data model (reused, not rewritten):** `opportunities → opportunity_versions → benefits, requirements, steps, sources, windows, eligibility_rule_sets`. Plus taxonomy, authorities, source_registry, snapshots, change_events, review_tasks.

**Area 1 — Onboarding & Founder Profile (10 modules, 6 layers):**
- M1 Fact dictionary v5 (~60 canonical facts: key, type, dimension, stage, fixable, sensitive, asked_in, refresh_after_days, values, labels en/hi/mr)
- M2 Reference data (districts, flags, ODOP, category options by state)
- M3 Derived facts engine (special_category_pmegp/cmegp, is_new_unit, enterprise_size, women/sc_st_owned_enterprise, etc.)
- M4 Question bank v2 (40+ questions, 3 languages, why lines, options_source, can_skip)
- M5 Flow orchestration (stages 1–7 + refinement, information gain)
- M6 Screens & copy (district/category pickers, ownership screen, why lines, prefer-not-to-say)
- M7 Consent & privacy (consent before saving sensitive facts, delete/download, retention)
- M8 Founder profile & persistence (merge anonymous→signed-in, About me, staleness, multi-business)
- M9 Output contracts (FounderProfile → eligibility/path/service/producer views)
- M10 Coverage, personas & analytics (14 personas, funnel events, weekly quality report)

**MVP roadmap milestones:** M1 Results engine · M2 Founder flow · M3 Roadmap & readiness · M4 Catalog to launch quality · M5 Languages & mobile login · M6 After-result features. Catalog work (M4) runs in parallel from M1.

**Key algorithms:**
- `evaluateEligibilityRules` — all/any trees, 12 operators, unknown → missing fact, fail_closed.
- `cleanFacts` — validates answers against fact dictionary.
- `buildResults` — sorts catalog into 4 buckets + registrations; project-limit settle; combination.
- `classifyRecord` — buckets A/B/C/D, fixable-answer rescue, freshness/window.
- `chooseCombination` — best compatible subset by subsidy.
- `computeBenefit` / `pickRate` — subsidy/own/loan lines from `benefit_rate` rows.
- `nextStep` — adaptive question selection by information gain (≤7 refine questions).
- `searchActivities` — trigram similarity over labels/synonyms in 3 languages.

**Two matching bug fixes applied:** (1) store activity codes not labels; (2) false hard rule → bucket D regardless of unknown facts.

**Catalog:** `opportunities → opportunity_versions → benefits/requirements/steps/sources/windows/rules`. 6-check publication gate (primary source opened today; status+window confirmed; eligibility rules match guideline; benefit rates per category; relationships set for every record in same pack; documents listed). Target 10 records/week → ~45 records in ~5 weeks.

**Stacking model:** `scheme_relationship` table (stackable/exclusive/sequential/conditional/unknown) with source URL + quote. Engine never infers "stackable" across ministries.

**Freshness pipeline:** weekly crawl → diff → strong model summarizes → reviewer accepts/rejects → publish new version. Status sweep: 30-day amber, 60-day → bucket C.

**Reference data (M2):** districts (LGD codes), district flags (aspirational/NE/hill/border/coastal), district ODOP, place classification rules, category options by state, minority communities. Exposed via `src/lib/reference/`.

## 6. Current status

**Area 1 (Onboarding):** Largely complete on branch `area1-onboarding`. Commits confirm M1 (fact dictionary v5), M2 (reference data start), M3 (derived facts), M4 (questions + "why" lines), M7 (consent + RLS + delete-my-answers), M8 (shared person facts across businesses), M9 (per-area profile views), M10 (bank-check promotion + 14 personas). M5/M6 extensions per roadmap.

**Catalog:** 187 records published (141 active, 18 paused, 4 pending renewal, 24 closed). 174 structured Central seed records; state packs (MH/UP/BI + Delhi/Jharkhand) being added. Lighter 6-check gate in use. Status sweep: 30-day amber, 60-day → bucket C.

**Engine:** Bugs #2/#3/#4 fixed. Stacking table live with 6 exclusive pairs. Benefit calculator + `benefit_rate` rows being populated. Rule validation trigger (FR-05) planned in M4.

**Infra:** Supabase provisioned (183 migrations, 113 seeds applied); Vercel project `center-app`; mobile OTP pending SMS provider (MSG91/2Factor) + DLT registration; Resend not configured; service-role key not set on Vercel; no `SUPABASE_SERVICE_ROLE_KEY` in env.

**GTM tools:** hidden via `NEXT_PUBLIC_SHOW_GTM_TOOLS=false`, not deleted.

**myScheme data (new):** Full fetch complete — 4,772 schemes with complete details (descriptions, benefits, exclusions, eligibility, documents, FAQs, application channels) stored in `data/myscheme.db` (123 MB, 17.9 MB zipped) and exported to CSV/Markdown. This is the raw discovery source for curation of the 45 MVP records.

**Tests:** 1,196/1,197 pass (one pre-existing timeout in a 400-iteration fuzz test). All 245 `src/lib/start` tests pass. TypeScript, ESLint, production build pass (74 routes).

**Branches:** `area1-onboarding` (active), `main`, `mvp/m3-founder-redesign`. Remote still `center-app.git` (rename to udyamveda pending, but not required).

## 7. Key technical decisions (summary)

1. Common core + industry packs (not per-industry rewrites).
2. Rules engine decides; LLM only explains. Cost < ₹1/session.
3. Fact dictionary (~60 canonical facts) is the single list rules may use; enforced by DB trigger.
4. Adaptive onboarding by information gain; ≤8 screens to first result; "don't know" valid; sensitive questions late with reason + "prefer not to say"; no ID numbers stored.
5. Four result buckets (A/B/C/D); fixable vs hard facts; bucket C for closed/pending-renewal.
6. Status beats breadth: Open/Closed/Pending renewal/Unknown + "last checked"; >60 days unchecked → bucket C.
7. Honest amounts: separate lines from `benefit_rate` rows per category × area.
8. Stacking model: relationship table with source URL + quote; never infer "stackable" across ministries.
9. Reuse, don't rewrite: catalog schema, rules engine, ranking, evidence model; simplify review gate.
10. No forced onboarding; drafts in localStorage until save.
11. States: 5 (MH, UP, BI, Delhi, Jharkhand).
12. NIC 2008 codes stored now; NIC 2025 mapping added when Udyam switches.
13. DPDP Act 2023: no ID numbers; sensitive facts only with consent; one-tap delete; 24-month staleness flag.
14. Founder session = 0 strong-model calls.

## 8. What's left to complete the product (next build sequence)

1. **Provision Supabase remote** — push 183 migrations + 113 seeds; bootstrap a trusted reviewer; run release checks. (Blocked on CLI auth.)
2. **Complete M2 reference data** — seed MH/UP/BI (and Delhi/Jharkhand) districts, flags, ODOP, category options. Needed for district/category pickers (M6).
3. **Complete M6 screens** — district picker, category picker, ownership screen, "why" lines, prefer-not-to-say, progress indicator, answer summary, helper mode.
4. **Complete M7 consent + M8 profile** — consent screen, delete/download, About me page, merge anonymous→signed-in, staleness prompts, multi-business.
5. **Complete M9 output contracts** — typed `FounderProfile` with 4 views (eligibility/path/service/producer) for Areas 2–5.
6. **Curate & publish the 45 MVP records** — use the fetched myScheme data (`data/myscheme.db`) + existing 174 Central seeds; populate `benefit_rate` rows and `scheme_relationships`; 6-check gate; target 10/week.
7. **M5 languages & mobile login** — Marathi translations (owner review), MSG91/2Factor OTP + DLT registration, DPDP consent text (lawyer review).
8. **M6 after-result features** — explainer, alerts (Inngest cron + WhatsApp/email), project-report outline, feedback, helper mode, voice input, performance, metrics.
9. **Rename Vercel project** `center-app` → `udyamveda`; verify worker logs; promote catalog data only after publication gate passes.
10. **Email delivery** (Resend) for application workspace deadlines and change alerts.

## 9. Immediate next actions I can take

- Implement **M2 reference data** (districts/flags/ODOP/category options) for MH/UP/BI.
- Implement **M6 screens** (district picker, category picker, ownership screen).
- Build a **curation view** over `data/myscheme.db` to pick the 45 MVP records and generate seed JSON.
- Implement **M9 output contracts** (`FounderProfile` + 4 views).
- Write an **export script** for a shareable JSONL dump of the myScheme DB.

Tell me which to start on (or say "all in order" and I'll work through 1–10).
