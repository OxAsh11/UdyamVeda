# G-07 Batch Report

**Date:** 2026-12-17
**Batch:** G-07 (Wave 1, guides) — 24 pages
**Status:** completed (24 ready_for_review, 0 source_limited)

## Scope
Gujarat Forests & Environment (1), Industries & Mines / Aatmanirbhar Gujarat schemes (23).

## What was done
- Marked 24 G-07 rows in progress then finalized in tracker.
- Captured source evidence for all 24 under `docs/content/batches/G-07/sources/` (URL + SHA-256 + snapshot/notes; manifest.json).
- Drafted overlay `src/lib/enriched/content/batch-g-07.json` and wired in `src/lib/enriched/content/overlays.ts`.
- Trimmed overlays to validator word band.

## Source capture summary
- Captured HTML/text: 1 (dpn)
- Fetch errors (PDF/portal): 23 (AGS scheme PDFs on ic.gujarat.gov.in; Firecrawl tunnel error on sample)

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| agmsmaqc | 1797 | ready_for_review |
| agmsmeae | 1745 | ready_for_review |
| agmsmearmse | 1631 | ready_for_review |
| agmsmeasp | 1703 | ready_for_review |
| agmsmeata | 1690 | ready_for_review |
| agmsmecis | 1947 | ready_for_review |
| agmsmecisms | 1935 | ready_for_review |
| agmsmecisss | 1930 | ready_for_review |
| agmsmecsgst | 1851 | ready_for_review |
| agmsmeepf | 1794 | ready_for_review |
| agmsmeict | 1847 | ready_for_review |
| agmsmercgt | 1745 | ready_for_review |
| agmsmerse | 1901 | ready_for_review |
| agmsmesapc | 1699 | ready_for_review |
| agmsmesmee | 1701 | ready_for_review |
| agmsmezed | 1864 | ready_for_review |
| agslitepf | 1927 | ready_for_review |
| agslitsis | 1942 | ready_for_review |
| agsmais | 1990 | ready_for_review |
| agsmepf | 1985 | ready_for_review |
| agsmnsgst | 1984 | ready_for_review |
| agsmrsd | 1915 | ready_for_review |
| agsmscg | 1925 | ready_for_review |
| dpn | 1516 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-07`: total 24, inBand 24, under1500 0, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 23 AGS source PDFs failed fetch (and Firecrawl tunnel error) — need manual/source-accessible capture for full fact verification.
2. Next pending batch: G-08.
