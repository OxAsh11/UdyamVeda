# Supabase Schema — Current State (as of 30 Nov 2026)

**Project:** `xvbirrthvzhhpkdciywd` (Supabase, region inferred from URL)
**Schema:** `public` (plus `auth` for users)
**Access:** anon key works for read on public tables; service role key present in `.env.local`.

---

## 1. Tables that exist (55 total)

### User / onboarding / profile tables
| Table | Purpose | Rows (live) |
|---|---|---|
| `businesses` | One row per business. `owner_id → auth.users`. Holds name, slug, state, district, sector, lifecycle_stage. | 0 |
| `business_memberships` | Links users to businesses with a role (owner/admin/member/professional). PK (business_id, user_id). | 0 |
| `business_facts` | **The core answer store.** One row per (business_id, fact_key). `fact_value jsonb`, `source`, `confidence`, `verified_at`, `answer_state` (answered/dont_know/declined), `scope` (business/person), `answered_at`, `question_version`. | 0 |
| `consent_records` | Consent before saving sensitive facts. `user_id`, `business_id`, `purpose`, `policy_version`, `granted`, `granted_at`, `withdrawn_at`. | 0 |
| `business_documents` | Uploaded documents (storage path, mime, size, checksum, sensitivity, expiry, deleted_at). | 0 |

### Onboarding reference tables (seed data)
| Table | Purpose | Rows (live) |
|---|---|---|
| `packs` | Industry packs (food, livestock_fisheries, agri, manufacturing, services_retail, tech_lite). | 6 |
| `activities` | Plain-language activities → NIC codes + packs. | 83 |
| `activity_packs` | Maps activity → pack. | — |
| `fact_definitions` | Fact dictionary. `key`, `value_type`, `allowed_values`, `fixable`, `sensitive`, `ask_stage`, `pack_ids`, `label_en/hi/mr`, `why_en`, `dimension`, `asked_in`, `refresh_after_days`, `active`. | 70 |
| `questions` | Question bank. `id`, `ask_stage`, `sort_order`, `answer_kind`, `prompt_en/hi/mr`, `help_en/hi/mr`, `why_en/hi/mr`, `options_source`, `can_skip`, `needs_owner_review`, `depends_on`, `active`. | 40 |
| `question_facts` | Maps question → fact_key(s). | — |

### Catalog / opportunity tables (174+ records)
`opportunities`, `opportunity_versions`, `opportunity_benefits`, `opportunity_requirements`, `opportunity_steps`, `opportunity_windows`, `opportunity_sources`, `opportunity_packs`, `opportunity_taxonomy_terms`, `opportunity_authority_reviews`, `eligibility_rule_sets`, `benefit_rates`, `scheme_relationships`

### Catalog ops tables
`source_registry`, `source_snapshots`, `change_events`, `ingestion_runs`, `review_tasks`, `catalog_review_checks`, `catalog_reviewers`, `catalog_audits`, `catalog_audit_items`, `catalog_discoveries`, `catalog_taxonomies`, `catalog_taxonomy_terms`, `authorities`, `authority_coverage`, `authority_relationships`, `source_resolution_reviews`, `opportunity_drafts`, `rule_field_mappings`

### Application / lifecycle tables
`applications`, `application_tasks`, `application_status_events`, `application_task_status_events`, `application_document_links`, `saved_opportunities`, `recommendation_runs`, `recommendation_results`, `content_translations`, `notifications`, `notification_preferences`, `concierge_requests`, `audit_logs`

---

## 2. How user onboarding data is stored

### Pattern: business-scoped facts
- A user (`auth.users`) owns one or more **businesses** (`businesses` table, `owner_id → auth.users`).
- Each business has **memberships** (`business_memberships`, role: owner/admin/member/professional).
- Answers are stored as **facts** in `business_facts`: one row per (business_id, fact_key). `fact_key` matches `fact_definitions.key`.
- `fact_value` is `jsonb` — stores the raw answer (string, number, boolean, or array).
- `answer_state`: `answered` | `dont_know` | `declined` — so "don't know" and "prefer not to say" are first-class, not nulls.
- `source`: defaults to `user` (also `derived`, `document`).
- `confidence`: numeric (0–1), defaults to 1.
- `verified_at`: null until a document check exists (Area 3).
- `scope`: `business` (default) or `person` — person/family facts (age, gender, category) are stored once per user with `scope='person'` and shared across all their businesses. Turnover/premises stay `scope='business'`.
- `answered_at`: when the founder gave the answer (for staleness).
- `question_version`: which version of the question they answered (for re-asking when questions change).

### Consent pattern
- `consent_records`: one row per (user, purpose, policy_version). `granted boolean`, `granted_at`, `withdrawn_at`. Sensitive facts are only persisted after consent.

### Document pattern
- `business_documents`: storage path, file name, mime type, size, checksum, sensitivity level (standard/sensitive/highly_sensitive), expiry, soft-delete (`deleted_at`).

### Nomenclature conventions
- Table names: `snake_case`, plural nouns (`business_facts`, `opportunity_versions`).
- Primary keys: `id uuid default gen_random_uuid()` (or composite PKs for join tables).
- Foreign keys: `{entity}_id uuid references public.{entity}(id) on delete cascade`.
- Timestamps: `created_at timestamptz default now()`, `updated_at` with trigger.
- Soft deletes: `deleted_at timestamptz` (business_documents).
- JSONB for flexible data: `fact_value`, `allowed_values`, `depends_on`, `geography`.
- RLS enabled on all tables; policies use `is_business_member()` helper.
- Fact keys match `fact_definitions.key` exactly (enforced by FK on `question_facts`).
- Question IDs match `questions.id` (e.g., `q_activity`, `q_state`).
- Activity IDs match `activities.id` (e.g., `pickles_chutney`, `nic_24`).
- Pack IDs match `packs.id` (e.g., `food`, `manufacturing`, `services_retail`).

### What's NOT in the DB yet
- `districts`, `district_flags`, `district_odop`, `place_classification_rules`, `category_options_by_state` — these are reference data (M2) that is `complete: false` in `reference.json`. Not seeded.
- `founder_person_facts` as a separate table — person facts use `scope='person'` in `business_facts` instead.
- NIC 2025 codes — `activities.nic2025_codes` column exists (default empty) but is unfilled.
- No user data yet — 0 businesses, 0 facts (the product is pre-launch).

### Seed data version gap
- Remote DB has **v4** seed data: 40 questions, 70 fact_definitions, 83 activities, 6 packs.
- Local seed JSON has **v5** data: 40 questions (reordered), 91 fact_definitions, 160 activities (90 curated + 70 NIC divisions), 6 packs.
- The v5 migrations (`20261101*`) and reordered questions (`20261130*`) have **not** been applied to the remote DB.
- `fact_definitions` on remote still has 70 rows (v4), not 91 (v5). So `dimension`, `asked_in`, `refresh_after_days` columns exist but the v5 fact rows aren't there.

### Key pattern to follow for new onboarding work
If you add new facts/questions/activities, follow this pattern:
1. Add to `supabase/seed/mvp/facts.json` / `questions.json` / `activities.json`.
2. Run `scripts/mvp-foundation-sql.mjs` to generate a migration SQL file.
3. Apply via `scripts/apply-catalog-remote.ps1` (or manually).
4. The UI reads from Supabase via `loadStartBundle()`; in dev, falls back to local JSON.
5. Never hand-edit generated SQL; always regenerate from JSON.
6. Fact keys must be `^[a-z][a-z0-9_]*$` and must exist in `fact_definitions` before a question can reference them (FK constraint).
7. Every question's facts must be read by a rule, rate, or named downstream area (enforced by `questions-seed.test.ts`).
