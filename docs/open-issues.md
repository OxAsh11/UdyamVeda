# Open issues register

Audit date: **11 Dec 2026**. Branch `area1-onboarding`.

Each item has evidence (file:line or a query result) and a fix. Severity is
about user or crawler impact, not effort.

- **P0** — breaks something live, or will on a known date
- **P1** — real damage, no deadline
- **P2** — worth doing, not urgent

Status: `OPEN`, `FIXED 11 Dec`, `BLOCKED`.

## Index

The letter is only a grouping; the number has no priority meaning. Sort by
the Severity column, not by the code.

| Code | Issue | Status | Severity |
| --- | --- | --- | --- |
| **C1** | Public SEO surface was dynamically rendered and uncacheable | FIXED 11 Dec | P0 |
| **C2** | Sitemap silently dropped every scheme and hub URL on a catalog blip | FIXED 11 Dec | P0 |
| **C3** | Every scheme and guide page fetches the whole catalog, twice | FIXED 11 Dec — shared data cache, 1h, tag `published-catalog` | P1 |
| **C4** | No `generateStaticParams` on any public dynamic route | FIXED 11 Dec (runtime ISR); build-time prerender now unblocked by C3 | P1 |
| **C5** | Guide pages hit the database they do not need | FIXED 11 Dec (4s deadline) | P2 |
| **C6** | `revalidate` was 300 across the SEO surface | FIXED 11 Dec | P2 |
| **D1** | `authorities` RLS omits two statuses that `opportunities` allows | OPEN | P1 |
| **D2** | 12 closed records remain portal-blocked | OPEN | P2 |
| **D3** | Freshness decay with no automation | OPEN | P2 |
| **F1** | Cadence backfill migration never applied | OPEN | P0 |
| **F2** | Crons have never run | OPEN | P0 |
| **F3** | No per-run cap in `queueSourcesForCadence` | FIXED — 50 per run, live on `main` (`4d236b6`) | P0 (dated) |
| **F4** | Backfill's first two `UPDATE`s are no-ops | OPEN | P2 |
| **G1** | `htmlToText` is called but never defined | OPEN | P1 |
| **G2** | Promotion run is stalled | OPEN | P1 |
| **G3** | Tracker CSV holds a raw multi-line traceback | OPEN | P2 |
| **O1** | Legal surface is not deployed | FIXED — live on `main` (`e1f81fa`), all four pages return 200 | P1 |
| **O3** | Renamed slugs 404 with no alias | OPEN | P2 |
| **O4** | Supabase REST layer stuck — site down for crawlers (was also O2) | RESOLVED 11 Dec by project restart — watch for recurrence | P0 |
| **V1** | Three competing design systems | OPEN | P1 |
| **V2** | Colour carries no meaning on the public surface | OPEN | P1 |
| **V3** | `.vv-eyebrow` fails contrast | OPEN | P1 |
| **V4** | Display typography is too extreme to read | OPEN | P2 |
| **V5** | Vertical rhythm costs a lot of scrolling | OPEN | P2 |
| **V6** | Glass and blur cost mobile frames | OPEN | P2 |


**Deploy status, 11 Dec 16:15.** Fixes C1, C2, C4, C5, C6 are on
`area1-onboarding` (`de49b0d`), with a green `next build`. They are **not live
until `main` is updated** — production still serves the old code, so
`udyamveda.in` still ships `no-store` on scheme pages until then.

**O4 outcome.** `notify pgrst, 'reload schema'` did not clear it. A full
project restart did (dashboard → Settings → General → Restart project; the
"Fast database reboot" option only restarts Postgres, which was healthy).
After restart: 272-row catalog read 0.88s (was 503 after 120s), `/schemes`
200, live sitemap back to 1,367 URLs including all 10 categories. Root cause
is unknown — no connection exhaustion (14/60). If `PGRST002` returns, restart
first, then raise it with Supabase support. Note the dashboard banner:
**scheduled Supabase maintenance 15 Dec 19:45–20:45.**

Groups: **C** crawlability · **F** freshness automation · **G** guide promotion · **O** deployment and operations · **D** data integrity · **V** design.

---
## Crawlability and rendering

### C1 · Public SEO surface was dynamically rendered and uncacheable — `FIXED 11 Dec` · P0

Every public catalog page reached Supabase through `@/lib/supabase/server`,
whose `createClient()` calls `await cookies()`. Per the installed Next 16.2.2
docs, `cookies` is a request-time API and "using it in a layout or page will
opt a route into dynamic rendering". Consequences:

- `export const revalidate = 300` on all six public catalog routes was dead code.
- Dynamic pages ship `private, no-cache, no-store, max-age=0, must-revalidate`,
  so neither the CDN nor any crawler could reuse a response.
- Every Googlebot / GPTBot / ClaudeBot hit on ~1,900 URLs was a cold function
  invocation plus a Supabase query.

**Measured in production, 11 Dec** (`curl -w` against `udyamveda.in`):

| URL | TTFB | `Cache-Control` | Vercel cache |
| --- | ---: | --- | --- |
| `/` | 0.86s | `public, max-age=0, must-revalidate` | **HIT**, prerendered, age 8h |
| `/schemes` | **26.8s** | `private, no-cache, no-store, ...` | MISS |
| `/sitemap.xml` | **27.3s** | — | MISS |

The homepage is the control: it does not touch the catalog, so it prerenders
and sits on the CDN. `/schemes` is the same app, one dependency different.

Fix applied: added `src/lib/supabase/public.ts` (`createPublicReadClient`, anon
key, no cookies) and pointed `createCatalogReadClient` at it. RLS already
scopes `anon` to published rows — policies `published opportunities are
public`, `published opportunity versions are public` — so output is unchanged
for anonymous visitors and bots. Also wrapped `resolveRecord` in React
`cache()` so `generateMetadata` and the page body no longer each run the same
reads.

### C2 · Sitemap silently dropped every scheme and hub URL on a catalog blip — `FIXED 11 Dec` · P0

`searchPublishedOpportunities` catches internally and returns
`availability: 'unavailable'` with no items instead of throwing, so the
sitemap's `catch {}` never fired. A transient Supabase failure produced a
**200 response with ~1,100 URLs missing** — telling crawlers those pages no
longer exist. Not theoretical: the pooler and PostgREST failed three times
during this audit (see O2).

**This was live while the audit ran.** `https://udyamveda.in/sitemap.xml`
returned 200 with 1,017 URLs, of which:

- 822 scheme-detail URLs — exactly the guide count, all from committed JSON
- **0 category URLs**
- 176 hubs — the guide-derived ones only

Spot-checked: `pmfby` and `mukhyamantri-udyami-yojana`, both active and
verified, were **absent**. Every curated catalog URL was missing.

Fix applied: `src/app/sitemap.ts` now checks `availability` and throws, and is
`force-dynamic` so the throw happens per request rather than turning a
transient outage into a failed deploy. A 5xx makes Google retry and keep the
last good copy.

### C3 · Every scheme and guide page fetches the whole catalog, twice — `FIXED` · P1

**Fixed 11 Dec 2026.** The unfiltered `searchPublishedOpportunities()` now
goes through `unstable_cache` (key `published-catalog/v1`, revalidate 3600 s,
tag `PUBLISHED_CATALOG_TAG`). Only an available result is stored; an outage
throws inside the cached function so the next caller retries. Filtered and
limited reads bypass it. Measured locally on a production build: first page
3.2 s (pays the ~2 s catalog read), next hub page 0.18 s. Payload 378 KB,
under the 2 MB data-cache item limit. Each route bundle gets its own entry
(Next keys on the compiled function text), so the sitemap holds a second copy:
at most one read per bundle per hour. After a catalog migration, pages show
the change within the hour, or call `revalidateTag('published-catalog')`.

`resolveRecord` calls `searchPublishedOpportunities()` with no filter, and the
related-schemes block in
`src/app/schemes/[scope]/[authority]/[scheme]/page.tsx` fetches it again. One
no-argument read is **5 PostgREST round trips** (opportunities, versions,
authorities, benefits, windows), three of them sending an `.in()` list of
every version id. Dynamic rendering hid the cost by spreading it over
requests.

Correction worth recording: the catalog is **272** rows, not the 1,094 shown
in the schemes browser (that figure includes discovered/staging listings). So
row volume is not the problem — see O4 for why the build actually timed out.
This is still a real inefficiency and the thing to fix before C4.

Fix: give the no-argument catalog read a shared cache (`unstable_cache`, or
`use cache` if `cacheComponents` is ever enabled) so a build or request window
reads it once; and resolve a scheme by slug rather than by scanning the full
catalog. Then re-add C4.

### C4 · No `generateStaticParams` on any public dynamic route — `BLOCKED on C3` · P1

Nothing is prerendered at build. With C1 fixed, pages are ISR-cached on first
hit, which is the main win; prerendering would remove the cold first hit
across ~1,900 URLs. A working implementation was written and reverted — see
the note in the scheme route for why.

### C5 · Guide pages hit the database they do not need — `OPEN` · P2

The 822 guides are committed JSON (`src/lib/enriched/*.json`), but
`resolveRecord` runs before the `findGuide` fallback, so a pure guide page
does catalog reads and then ignores them. Catalog records must keep
precedence over a guide on the same path, so the order cannot simply be
swapped — resolving by slug (C3) removes most of the cost.

### C6 · `revalidate` was 300 across the SEO surface — partly `FIXED 11 Dec` · P2

Scheme text changes on review, not by the minute. Scheme detail is now 3600.
`/schemes`, `/schemes/[scope]`, `/schemes/[scope]/[authority]`, `/categories`
and `/categories/[category]` are still 300.

### What is already correct

Confirmed working, do not redo: `robots.ts` explicitly allows GPTBot,
OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and
Applebot-Extended while excluding product paths; no middleware intercepts
bots; real `notFound()` 404s on all six public dynamic routes; JSON-LD on all
eight SEO page types; `noindex` on the 4,771 unverified
`/schemes/discovered` listings; server-rendered `?page=N` pagination that
bots can walk; `llms.txt` in `public/`; `lang="en-IN"` declared once in the
root layout, with no conflicting hreflang.

---

## Freshness automation

### F1 · Cadence backfill migration never applied — `OPEN` · P0

`supabase/migrations/20261209249000_source_registry_cadence_backfill.sql` is
the only pending migration; latest applied is `20261209248000`. All **1,059**
`source_registry` rows still have `last_checked_at IS NULL`, so every source
counts as due on any scheduler pass.

### F2 · Crons have never run — `OPEN` · P0

`ingestion_runs` is **empty** — zero rows, ever — though the cron code has
been on `origin/main` for two days and two 02:00 daily windows have passed.
The three Inngest cron functions are almost certainly not registered in
production. This was the one check that could not be made from the CLI
(expired token, dashboard only).

Net effect: nothing re-verifies anything. The 91% fresh figure decays with no
process behind it.

### F3 · No per-run cap in `queueSourcesForCadence` — `FIXED` · P0 (dated)

`src/lib/ingest/functions.ts` sends one event per due source in a single
`inngest.send(due.map(...))`, each triggering a Firecrawl scrape. With F1
unfixed every source is due, so the first weekly pass queues the whole weekly
bucket — **436 sources** — and the monthly pass 599, against a Firecrawl
budget of roughly 625 remaining credits.

**Next weekly window: Monday 15 Dec, 03:00.** Applying the backfill does not
prevent this: it seeds only 236 rows, leaving 845 of 1,059 still due.

Fix: cap each run (50–100, oldest-checked first) before the crons are live.

### F4 · Backfill's first two `UPDATE`s are no-ops — `OPEN` · P2

`cadence` and `active` are both `NOT NULL`, so `where cadence is null` and
`where active is null` match zero rows. Harmless, but the "missing values fall
back to monthly" case the migration describes cannot occur.

---

## Guide promotion run

### G1 · `htmlToText` is called but never defined — `OPEN` · P1

`scripts/promote-batch.mjs:286` calls `htmlToText(html)`. The identifier is
not defined or imported anywhere in the file — a genuine `ReferenceError`. It
sits in the direct-fetch fallback, reached only when Firecrawl fails, so every
Firecrawl failure on an HTML page becomes a crash instead of a working
fallback. **796 guides are still pending**, so this will recur.

### G2 · Promotion run is stalled — `OPEN` · P1

Of 822 queued: 796 pending, 7 self-checked clean, 14 failed, 5
self-check-failed. **19 of the 26 attempted errored.** Causes: 9 fetch
failed, 2 source 404, 5 extraction returned nothing (no steps / requirements
/ benefits), 1 PDF with no extractable text, 1 timeout, 1 G1.

### G3 · Tracker CSV holds a raw multi-line traceback — `OPEN` · P2

`docs/seo/promotion-tracker.csv` has a Python traceback written into a field
with embedded newlines, so naive line-based parsing miscounts the file.
Truncate `last_error` to one line on write.

---

## Deployment and operations

### O4 · Supabase REST layer stuck — the site is down for crawlers — `OPEN` · P0 LIVE

*(Absorbs what was listed separately as O2, "Supabase instance instability" — same root cause, so it is one issue, not two.)*

Measured 11 Dec. A plain `select` of 272 rows with **no** `.in()` list, over
PostgREST with the anon key, took **120s and returned 503**. Earlier calls
returned `504 upstream request timeout` and
`503 PGRST002 Could not query the database for the schema cache`.

The database itself is healthy: the same query over the pooler via
`supabase db query` returns 272 rows immediately. So this is PostgREST /
connection-pool exhaustion, not Postgres and not query cost.

This is the real cause of the 26.8s TTFB on `/schemes` (C1), the truncated
live sitemap (C2), and the 60s build-prerender timeouts attributed to C3.
Everything public reads through PostgREST, so while it is degraded the site
is effectively down for crawlers.

**Narrowed down, 14:3x on 11 Dec.** It is NOT connection exhaustion:
`pg_stat_activity` shows **14 of 60** connections used, 1 active, 0
idle-in-transaction, nothing waiting on a lock. Postgres answers instantly
over the pooler. So PostgREST's own schema cache is stuck — `PGRST002` is
literally "Could not query the database for the schema cache".

By then `https://udyamveda.in/schemes` had gone from 26.8s to **fully down**:
status 000, 70s, zero bytes. A guide page fetched as Googlebot also returned
zero bytes in 60s, even though its content is committed JSON (see C5).

Remedy, cheapest first:

1. `notify pgrst, 'reload schema'` over SQL — the documented PostgREST
   schema-cache reload. Non-destructive, no data change. Needs an explicit
   confirmation to run from an agent session.
2. If that does not clear it, restart the project: Supabase dashboard →
   Project Settings → General → Restart project. Roughly a minute of downtime.
3. Check compute size and whether the instance is at its ceiling, and read
   the PostgREST logs for the window where it began failing.
4. Check `status.supabase.com` for a regional incident before assuming it is
   project-specific.

Verification: `GET /rest/v1/opportunities?select=id&limit=1` with the anon key
should return 200 in well under a second. Then `/schemes` should answer, and
on the second hit carry `X-Vercel-Cache: HIT` now that C1 is deployed.

### O1 · Legal surface is not deployed — `FIXED` · P1

`origin/main` is 4 commits behind `origin/area1-onboarding`. Two of them are
the legal pages (privacy, terms, disclaimer, cookies, grievance,
accessibility) and the `ashish@udyamveda.in` contact/grievance email. A
published grievance contact is a compliance surface, so this matters more
than ordinary merge lag.

### O3 · Renamed slugs 404 with no alias — `OPEN` · P2

`moca-production-linked-incentive-drones-components-closed` has a 308 in
`next.config.ts`, but there is no general slug-alias table or redirect list.
Nine schemes were recovered from `closed` to `active` recently; if any is
renamed, its old URL dies silently.

---

## Data integrity

### D1 · `authorities` RLS omits two statuses that `opportunities` allows — `OPEN` · P1

The public policy `published authorities are public` covers
`active, upcoming, closed, superseded, archived`, but `catalogStatuses()` and
the `opportunities` policy also include **`paused`** and
**`pending_renewal`**. For a scheme in either state, anon can read the
opportunity but not its authority row, so the authority label can come back
null on a public page. Add the two statuses to the authorities policy.

### D2 · 12 closed records remain portal-blocked — `OPEN` · P2

Of 23 closed records audited, 12 turned out to be live schemes (52%). The
remaining 12 are blocked on source reachability, so by that rate roughly 5
are live schemes currently invisible. Retry periodically: AYUSH came back
because its portal had *moved* (`anudan.ayush.gov.in`), and DRDO TDF and
Export Promotion Mission also resolved on retry.

### D3 · Freshness decay with no automation — `OPEN` · P2

Currently 248 fresh / 9 amber / 15 stale of 272; oldest 94 days. Depends on
F1–F3.

---

## Design and visual

### V1 · Three competing design systems — `OPEN` · P1

`vv-*` navy/saffron editorial (31 files), `.glass` translucent/blur (30
files), and the semantic `go/step/wait/urgent/act` tokens — used in **5**.
The colour system approved in October is the least-adopted thing in the
codebase.

### V2 · Colour carries no meaning on the public surface — `OPEN` · P1

`.vv-objective-orange|blue|teal|violet` and `.vv-accent-*` in
`src/app/globals.css` assign colour by card position. This is the original
"colours without meaning" complaint, still unfixed outside the dashboard.
Retire them in favour of the five semantic tokens.

### V3 · `.vv-eyebrow` fails contrast — `OPEN` · P1

`#f28c38` on `#f8f5ef` at 12px is about **2.3:1**, failing WCAG AA (4.5:1
for small text). It is on every section heading site-wide. `#9A4E07` passes
and keeps the saffron reading.

### V4 · Display typography is too extreme to read — `OPEN` · P2

Headlines run `clamp(2.8rem, 5.6vw, 5.6rem)` at `letter-spacing: -.075em`
and `line-height: .96` — roughly 90px with agency-tight tracking, for an
audience often reading a second language on mid-range Android.

### V5 · Vertical rhythm costs a lot of scrolling — `OPEN` · P2

`.vv-section { padding: 100px 0 }` with 80px hero grid gaps, on a product
whose value is information density.

### V6 · Glass and blur cost mobile frames — `OPEN` · P2

`backdrop-filter: blur(16px)` on the header plus `.glass` surfaces across 30
dashboard files.

Directions for V1–V6 were mocked up on 11 Dec; the editorial direction was
chosen, with Indian English confirmed as the only language for now (so no
hreflang or i18n work, and no Devanagari pairing needed yet).
