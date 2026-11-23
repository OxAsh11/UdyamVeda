# UdyamVeda

**India's business resource layer.** UdyamVeda brings government schemes, registrations and sector signals for Indian MSMEs into one place, and traces every claim to its official source.

A founder in India who wants a subsidy, a credit guarantee or a licence has to search dozens of ministry portals, each written differently and often out of date. UdyamVeda answers three questions for them:

1. **What am I eligible for?** Schemes, grants and programmes matched to the business.
2. **What do I have to do?** The steps, documents and deadlines, in plain language.
3. **Who decides?** The authority that owns the decision, with a link to its own page.

The rule behind the product: *explain the context, preserve the source, show the date, and keep the user close to the authority that owns the decision.*

---

## How a scheme gets onto the platform

Nothing reaches users because a model wrote it. Every record passes through an evidence pipeline with a human at the end.

```
103 government authorities (53 ministries + 50 departments, from IGOD)
        │  96 official portals registered as crawl sources
        ▼
CAPTURE ── official page or PDF saved as a snapshot, hashed (SHA-256)
        ▼
INTEGRITY ── snapshot exists, hash matches, source-anchor terms present
        ▼
EXTRACT ── AI drafts the structured record from the snapshot only,
        │   with exact source evidence; output is always "needs review"
        ▼
REVIEW ── a human reviewer checks 7 things per record: source, eligibility,
        │   benefits, application route, window, amendments, publication
        ▼
PUBLISH ── only approved records are shown; the beta gate also requires
            a 98% factual-accuracy audit
```

Failures are queued, not hidden. Failed captures, missing snapshots and source gaps each get their own report and admin screen. An alternate URL is treated as an evidence lead, never as a silent replacement for the official source.

### Where the catalog stands

| Item | Count | Where it comes from |
|---|---|---|
| Government authorities inventoried | 103 | `docs/catalog-coverage-report.json` |
| Official portals registered as sources | 96 | same report |
| Opportunity seed files | 109 | `supabase/seed/verified_*.sql` |
| Review-gated opportunity records | 174 | `docs/catalog-operations.md` |
| Database migrations | 175 | `supabase/migrations/` |

All 174 records are **in review**. None is public until a reviewer approves it.

---

## What the app does

**For businesses** (`/dashboard`)

- **Schemes**: browse source-linked schemes and check what the business may qualify for.
- **Registration**: start with the right business entity and prepare registrations. *We prepare, you submit*: the app never files on your behalf and never stores passwords or OTPs.
- **Applications and documents**: prepare applications and keep supporting documents in one place.
- **Compliance and calendar**: filing deadlines and scheme windows.
- **Strategy, plays and campaigns**: growth planning tools for the business.
- **Onboarding**: a short questionnaire that sets up the business profile.

**For catalog reviewers** (`/admin/catalog`)

Records, drafts, sources, source failures, source gaps, coverage by authority, authority crosswalk, relationships, change log, a preflight check and the release gate. Reviewer decisions are audited.

---

## Stack

| Layer | Technology |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Data and auth | Supabase (Postgres with row-level security, Auth) |
| Background jobs | Inngest |
| Source capture | Firecrawl |
| Extraction | OpenAI API (structured drafts, always held for review) |
| Email | Resend |
| Tests | Vitest, plus SQL release checks in `supabase/tests` |
| Hosting | Vercel; a Cloudflare build path via vinext is also configured |

---

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in your own keys
npm run dev
```

Open http://localhost:3000.

The app runs without catalog data. To load the catalog:

1. Apply the migrations in `supabase/migrations` in timestamp order.
2. Apply the seed files in `supabase/seed`.
3. Run `supabase/tests/catalog_release_checks.sql`.
4. Add a reviewer (see `docs/catalog-operations.md`).

### Environment variables

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | App and sign-in |
| `SUPABASE_SERVICE_ROLE_KEY` | Server and worker only; never expose it publicly |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_REASONING_EFFORT` | Draft extraction |
| `FIRECRAWL_API_KEY` | Source capture |
| `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY` | Background jobs |
| `RESEND_API_KEY` | Email |

Feature flags such as `NEXT_PUBLIC_AUTH_REQUIRED` and `NEXT_PUBLIC_SHOW_LEGACY_DRAFT_CATALOG` are listed in `.env.example`.

### Useful commands

```bash
npm test                      # unit tests (Vitest)
npm run typecheck
npm run lint
npm run catalog:check         # static checks on the catalog seeds
npm run catalog:local-gate    # what still blocks the beta gate
npm run source:capture -- --offset 0 --limit 5 --write   # capture official sources
npm run source:extract -- --offset 0 --limit 1 --write   # draft records from captures
```

The full catalog runbook, including retries, manual PDF capture and the reviewer workflow, is in [`docs/catalog-operations.md`](docs/catalog-operations.md).

---

## Repository layout

| Path | What |
|---|---|
| `src/app/(dashboard)` | The business-facing app |
| `src/app/admin/catalog` | Reviewer screens |
| `src/app/api` | API routes |
| `src/lib/catalog` | Review queues, source gaps, failure handling |
| `src/lib/ingest` | Authority directory, Firecrawl capture, extraction, Inngest jobs |
| `supabase/migrations` | The schema, the only source of truth for tables |
| `supabase/seed` | Catalog seeds and the authority baseline |
| `supabase/tests` | Release and live-status checks |
| `scripts/` | Catalog, source and release tooling |
| `docs/` | Runbook, audits, review ledger and generated reports |

---

## Principles

- **Source first.** Every scheme fact links to the official page it came from, with the date it was checked.
- **Humans publish.** AI drafts; a reviewer decides. No command in this repo publishes a record on its own.
- **Fail closed.** If the source, the snapshot or the review is missing, the record stays hidden.
- **Plain language.** Explain the decision behind the form, not just the form.

UdyamVeda is not a government service and does not give legal or financial advice. Always confirm with the authority that owns the scheme.

---

Built by [Ashish Mishra](https://github.com/OxAsh11).
