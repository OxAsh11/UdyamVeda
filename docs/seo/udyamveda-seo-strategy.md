# Udyam Veda SEO & AI-Search Strategy

**Date:** 10 Dec 2026 · **Status:** Phases 1–2 deployed to production (10 Dec 2026); Phase 3 in progress — v2 re-export + gate report + 6-guide pilot implemented, remaining Batch 1 (74) to follow; Phase 4 specified below
**Decision recorded:** phased enriched rollout — business-relevant × state × ministry, interlinked hub hierarchy, deep end-to-end scheme content. Not mass-indexing raw source copies.

---

## 1. What we actually have (audit, 10 Dec 2026)

### Source universe — `data/myscheme.db` (myScheme API scrape, 28 Nov 2026)

| Fact | Value |
|---|---|
| Schemes | **4,772** (4,771 unique slugs, 4,767 unique names) |
| FAQs | 52,712 (~11 per scheme) |
| Level | Central 711 · State 793 · State/UT 3,264 · blank 4 |
| Ministries / departments | 53 / 378 distinct (4,061 rows have no ministry — state schemes) |
| `beneficiary_state` (in DB, **not in the public export**) | 49 values; All/India 693, Gujarat 641, Uttarakhand 446, Madhya Pradesh 289, Goa 271, Puducherry 271, Haryana 249, Tamil Nadu 234 … |
| Categories (facet hits, multi-label) | Social welfare 1,453 · Education 1,110 · Agriculture/Rural/Environment 862 · **Business & Entrepreneurship 772** · Women & Child 470 · Skills & Employment 401 · Banking/Finance/Insurance 336 · Health 286 |
| Content completeness | brief 99% · detailed 99% · eligibility 99% · benefits 95% · documents 92% · exclusions 47% · official `references[]` URLs **4,763/4,772** · `scheme_close_date` only 50 |

**Critical export gap:** the Supabase staging export (`data/myscheme-export/`, `myscheme_schemes_raw`) dropped `beneficiary_state`, `basicDetails.state`, official `references[]`, and `applicationProcess` text. The DB retains all of it — re-export (Phase 2) is a prerequisite, not optional enrichment.

### Public surfaces today

| Surface | Route | Count | Depth |
|---|---|---|---|
| Reviewed catalog | `/schemes`, `/schemes/[slug]` | ~272 approved records (Supabase `opportunities` + approved versions) | Template has objective/benefits/eligibility/steps/requirements/fine print/sources, but rendered pages are only **360–520 words** — most dossiers are concise one-liners. |
| Discovered listings | `/schemes/discovered[/[slug]]` | 4,772 staging rows minus curated duplicates (name-token matcher ≥0.78) | Raw source text, truncated at 1,800 chars/block, ≤10 FAQs, links only back to myScheme. Opaque slugs (4,649 short; e.g. `astpss`). Labelled unverified throughout. |
| Articles | `/blogs` → `/resources/[slug]` | 8 hardcoded resources (`src/lib/marketing/resources.ts`), 2 of them “blogs” | ~1 paragraph + 3 bullets (~230 words). No author, no Article schema (now added), no `/blogs/[slug]`. |
| Sectors | `/sectors/[sector]` | 1 (`fisheries`) | Preview only. |

Legacy `src/lib/data/schemes.ts` (36 records, pre-review) and the 113 seed dossiers (`supabase/seed/`) are structured and factual but equally concise — the “deep” pattern to replicate is the **field structure** (objective, eligibility conditions/exclusions, benefits, steps with official URLs, documents, fine print, window, sources with anchors), expanded into full-page prose per §4. There is no lost long-form archive in the repo to restore.

### Technical SEO state before Phase 1 (verified live on udyamveda.in)

- `/robots.txt` **404**, `/sitemap.xml` **404** (also locally) — Google had only link discovery.
- **No canonical, no Open Graph/Twitter, zero JSON-LD** on home, `/schemes`, `/blogs`, scheme detail or resource detail; no `metadataBase` (root `src/app/layout.tsx`).
- Discovered pages had **no `generateMetadata`** — every one inherited the generic homepage title.
- `/schemes` renders all ~272 cards in one ~1 MB HTML page (rich content hidden in `<details>`).
- No ministry/state/category hub pages; the 10-group taxonomy (`src/lib/opportunities/taxonomy.ts`) existed only as in-page anchors.

---

## 2. URL architecture (Phase 2 migration target)

One canonical URL per scheme. Hubs are separate pages that **link** to it — schemes are never duplicated under multiple URLs.

```
/schemes/{scope}/{authority}/{scheme-slug}          ← canonical scheme page
/schemes                                             ← all reviewed schemes
/schemes/{scope}                                     ← India / one state hub
/schemes/{scope}/{authority}                         ← authority hub (ministry or department, within scope)
/categories/{category}                               ← business-domain hub, crosslinks every scope
/ministries/{ministry}  →  308 to the scope hub (no duplicate hub content)
/resources/[slug]                                    ← articles (unchanged canonical)
```

- **scope** = `india` for Central schemes, else the state/UT slug from `beneficiary_state` / `geography.locations` — `india`, `uttar-pradesh`, `gujarat`, …
- **authority** = ministry slug for Central schemes (`ministry-of-micro-small-and-medium-enterprises`), department slug for state schemes. Slugified from the `authorities.ministry` / `authorities.department` fields (schema `20260906120000_udyamveda_foundation.sql:62`), falling back to the authority display name with “, Government of …” stripped.
- **scheme-slug** = readable slug from the scheme name (strip state suffixes like `-up`, year/“closed” artefacts), disambiguated only on collision.

Worked example — the case that prompted this redesign:

| | URL |
|---|---|
| Old | `/schemes/artificial-limbs-assistive-equipments-up` |
| New canonical | `/schemes/uttar-pradesh/department-of-empowerment-of-persons-with-disabilities/artificial-limbs-assistive-equipments` |
| Breadcrumb | Home › Schemes › Uttar Pradesh › Dept. of Empowerment of Persons with Disabilities › Artificial Limbs / Assistive Equipments Scheme |
| Cross-linked from | `/schemes/uttar-pradesh`, the authority hub, `/categories/health-and-wellness`, related assistive-support schemes |

Domain/category is deliberately **not** a scheme-URL segment: schemes carry multiple facet labels (Business + Women + State…), so a category segment would force arbitrary or duplicated paths. Category hubs give the same discovery with one canonical URL per scheme.

**Migration mechanics (Phase 2, implemented):** `scope/authority/scheme-slug` is computed from DB fields in `published.ts` (authorities select extended to `level, ministry, department`) via `src/lib/opportunities/canonical-path.ts`, exposed as `canonicalPath` on `OpportunitySummary`. Redirects are route-level 308s rather than a static config map (so they follow the database, not a build-time snapshot): `/schemes/[scope]` treats an unknown single segment as a legacy scheme slug and permanently redirects to its canonical path, and the detail resolver likewise corrects wrong scope/authority segments. Internal links (shared `SchemeCard`) and the sitemap switched in the same release. Watch Search Console coverage for 4–8 weeks post-deploy.

## 3. Hubs & Wikipedia-style interlinking

Every page links up, down and sideways. Rules:

1. **Breadcrumbs** on every scheme/article page (also emitted as `BreadcrumbList` JSON-LD — done in Phase 1 for current URLs).
2. **Scheme page → siblings:** “Same authority” (≤6), “Same state/India scope”, “Same category”, “Same benefit type”; parent authority hub and scope hub; official portal + primary source (already in the evidence rail).
3. **Authority hub → children:** all its schemes grouped by benefit type, plus sibling authorities in the same scope, plus its ministry/state parent hub.
4. **Scope (state/India) hub → children:** authorities list with counts, schemes grouped by category and benefit type, links to peer state hubs (“Other states”) and to national equivalents.
5. **Category hub → children:** every scheme in that business domain across scopes, filterable by scope/benefit; links to adjacent categories.
6. **Articles ↔ schemes:** resource guides link to the schemes/portals they explain; scheme pages link to relevant guides. Related-resources logic already exists on `/resources/[slug]` — extend it to schemes.
7. **No orphan pages, no dead `<details>` dumps:** hub children are real links in server-rendered HTML; large hubs paginate (or split by benefit type) instead of hiding hundreds of cards behind collapsed sections.

## 4. Deep content template (every indexable scheme page)

Target: a page that fully answers “should I apply, what do I get, and how exactly?” — roughly **1,200–2,000 words of original explanation** built from source fields, not a one-liner and not a verbatim copy. Sections, in order:

1. **What this scheme is** — own-words overview (what it solves, who runs it).
2. **Who should apply / who should not** — eligibility in plain language + eligibility chips.
3. **What you get** — benefits itemised with amounts/percentages where sourced; “no direct cash” style boundaries stated plainly.
4. **Who it is for, exactly** — entity types, stage, sector, location, category/gender/caste/residence conditions from facets.
5. **Not eligible if** — exclusions.
6. **Documents to keep ready** — from `documents_md`, formatted as a checklist.
7. **How to apply, step by step** — from `applicationProcess` + references (Phase 2 re-export); mode (online/offline/CSC), official portal links per step.
8. **Fees, timeline and selection** — only where sourced; never invented.
9. **Application window & deadlines** — open/close dates or “rolling”, with last-checked date.
10. **Common mistakes / fine print** — sourced conditions that change outcomes.
11. **FAQs** — rewritten Q&A from the scheme’s source FAQs (schema `FAQPage` only when the Q&A is visibly on-page and genuinely helpful).
12. **Official sources** — references[] links, authority, source-checked date; “official portal is the final authority” line.
13. **Related schemes** — same authority/scope/category (see §3).
14. **Freshness block** — last verified, source fetched date, status.

Articles (`/resources`, `/blogs`) get the same treatment at article scale: original explanation, worked steps, official-source links, `Article` schema (done), author/reviewer identity, published + modified dates as real dates — replace the display-string-only `updated` field with ISO dates in the resource model.

## 5. Enrichment pipeline & indexing gates (Phase 3)

```
myscheme.db ──re-export v2──▶ staging v2 ──▶ score ──▶ rewrite/slugify ──▶ batch publish ──▶ index
  (+state, references,        (Supabase)      (gate)    (own-words guide)   (canonical URL)   (sitemap)
   applicationProcess)
```

**Re-export v2 must add:** `beneficiary_state` (array), `basicDetails.state`, `references[]` (title+URL), `applicationProcess.process_md` + mode, structured tags/facets (category, sub-category, benefit types, scheme_for, target beneficiaries).

**Scope definition (confirmed 11 Dec 2026):** UdyamVeda covers only (a) **business entities** — companies, MSMEs, startups, industries, traders, artisan/farmer *enterprises* — and (b) **individual persons as entrepreneurs/self-employed/proprietors/founders**, including SHG/family livelihood and self-employment schemes. Pure individual welfare (scholarships, pensions, maternity, patient benefits…) and institution/government-only beneficiaries are **out of scope**. Classification is by `target_beneficiaries` + entrepreneur signals, not myScheme `scheme_for` (which mislabels business schemes “Infra”) and not category alone. Applied to the 4,772-scheme universe: **925 in scope** (business 455 + entrepreneur-person 349 + mixed 112 + 9 category-verified), 3,792 out, 55 unknown. Mixed schemes (business route + institutional beneficiaries) stay in scope, but guides must lead with the business/person route. The 4,771 discovered listings (including individual-person schemes outside the deep-guide scope) remain the **traffic-discovery layer**: browsable from `/schemes` so people find Udyam Veda via search/AI for individual-scheme queries. Priority order is explicit: **business depth first** (done — Batch 1 + all-state Batch 2 + 272 reviewed upgrades), then a scheduled cron detail-coverage pass for the remaining individual schemes (owner-set-up, post-business-coverage).

**Indexing gate — a discovered scheme becomes indexable only when ALL hold:**

- Readable canonical slug (§2), de-duplicated against reviewed catalog (existing ≥0.78 name matcher) and against itself.
- Present: brief + benefits + eligibility + documents + ≥1 official reference + application process.
- Official reference URL resolves (live check at publish time; 4,763/4,772 have references).
- Own-words guide written to the §4 template (source text restructured and explained, credited — not pasted verbatim; this is the anti-duplicate/scaled-content control).
- State/authority/category fields clean enough to place it in the §3 hierarchy.
- Unverified remainder stays exactly as today: browsable at `/schemes/discovered/*`, `noindex, follow`, excluded from sitemap (Phase 1 sets this).

**Batch order — all three axes, sequenced:**

| Batch | Slice | Why first |
|---|---|---|
| 1 | Central in-scope (business + entrepreneur-person) × gate-pass × not curated-duplicate = **105** | Highest audience fit; ministries are few (Commerce 17, MSME 16, Textiles 10…) so ministry hubs complete quickly |
| 2 | State in-scope schemes, state hubs by in-scope count/demand (universe: 925 in-scope of 4,772) | State-by-state hub launches within the confirmed scope — never raw state scheme counts |
| — | Pure individual welfare + institution/government-only schemes (**out of scope**, 3,792) | Excluded by definition (11 Dec 2026), not deferred |

Within each batch: publish by ministry/department so each authority hub goes live complete, not as a dribble.

## 6. Technical SEO (Phase 1 — implemented)

- `metadataBase` = `https://udyamveda.in` (`NEXT_PUBLIC_SITE_URL` overridable), canonical on every public template via `src/lib/seo/site.ts` `pageMetadata()`.
- `src/app/robots.ts`: allow public + named AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended); disallow `/admin/ /dashboard/ /api/ /onboarding /start /login /signup /auth/`; sitemap + host declared.
- `src/app/sitemap.ts`: static hubs + all resources + **reviewed schemes only** (lastmod = `lastVerifiedAt`); hourly-cached (revalidate 3600). Discovered excluded by policy.
- JSON-LD: `Organization`+`WebSite` graph in root layout; `BreadcrumbList` on scheme/resource/hub pages; `WebPage` on scheme detail; `Article` on resources; `ItemList` on `/schemes`.
- Open Graph + Twitter cards on all public templates; `en-IN` locale; robots `max-image-preview: large`.
- Discovered list/detail: correct titles/descriptions, self-canonical, `noindex, follow` (Phase 1 policy).
- `public/llms.txt`: honest map for AI systems — reviewed catalog described, discovered explicitly flagged unverified.
- **Next (Phase 1b):** branded OG images (`opengraph-image.tsx`), real ISO dates in the resource model, `FAQPage`/`GovernmentService` schema only where the §4 content exists.

## 7. Measurement & governance

- **Google Search Console:** submit `sitemap.xml` on deploy; monitor Coverage (indexed scheme pages, discovered exclusions), queries per hub (state/ministry/category terms), and cannibalisation after the Phase 2 URL migration.
- **GA4 (via GTM, already installed):** landing page = scheme / hub / article; track CTR from hubs to official portals as the “entertained → action” conversion until the product launches.
- **AI search:** every month, prompt the brand + “<scheme name> eligibility <state>” in ChatGPT/Perplexity/Gemini; watch for citations of canonical URLs, correct dates and official-source attribution.
- **Freshness:** re-verify `lastVerifiedAt` on the existing cadence (30d deadline-sensitive / 90d rolling); stale scheme pages keep their warning block; re-scrape myScheme quarterly and diff into staging.
- **Editorial rule (unchanged):** nothing unverified is presented as verified. Enrichment changes presentation and completeness — it never upgrades a trust label without review.

## 8. Phases

| Phase | Work | Exit criterion |
|---|---|---|
| **1 (done, deployed 10 Dec 2026)** | Foundation above: robots, sitemap, canonical/OG/JSON-LD, discovered noindex+metadata, llms.txt | Live `/robots.txt` + `/sitemap.xml` 200 (290 URLs); canonical/Schema present on sampled templates |
| **2 (done, pending deploy)** | Hubs + URL migration: scope/authority/category hub routes, interlinking (§3), canonical scheme URLs (§2) with 308 redirects (`/schemes/[scope]` legacy-slug handler + wrong-segment correction in the detail resolver), shared `SchemeCard`, sitemap switched to canonical paths + hubs (419 URLs locally) | Old URLs 308→new (verified with curl); every reviewed scheme reachable from scope, authority and category hubs; breadcrumbs valid in UI + JSON-LD |
| **3 (started 10 Dec 2026)** | Re-export v2 (`scripts/export_myscheme_dataset_v2.py` → `data/myscheme-export-v2`, +state/references/how-to-apply) + scope-corrected gate report (`docs/seo/batch1-gate-report.md`: 4,414 gate-pass, **Batch 1 = 105** Central in-scope schemes, 925 in-scope universe) + DB migration (`20261210120000_myscheme_raw_v2_fields.sql`, apply in Supabase SQL editor) & import (`scripts/mvp-myscheme-import-v2.mjs`, dry-run verified) + discovered pages render v2 fields when present + **6 pilot deep guides** (`src/lib/enriched/pilot-guides.ts`: PLI White Goods, iDEX, LEAPS, Advance Authorisation, TTDF, Ayush Oushadhi) on canonical URLs, indexable, in hubs + sitemap (425 URLs) | Batches indexed per gate; zero raw-copy pages indexed |
| **3 (continued)** | Write guides for remaining Batch 1 (99), resolving matcher misses (e.g. CTMS, MSME-IPR component already have curated pages — link, don’t duplicate); then Batch 2 state in-scope schemes by hub | Each batch: gate → guide → hub interlink → sitemap |
| **4** | OG images, ISO article dates, FAQ schema where earned, internal-search → `/schemes` statics, quarterly re-scrape diffing | GSC queries/impressions growing per hub; AI citations observed |
