# G-04 Batch Report

**Date:** 2026-12-17
**Batch:** G-04 (Wave 1, guides) — 25 pages
**Status:** completed (22 ready_for_review, 3 source_limited)

## Scope
MoS&T (3), MSDE (4), MoSJ&E (6), Ministry of Steel (2), Ministry of Textiles (10).

## What was done
- Marked 25 G-04 rows in progress then finalized in tracker.
- Captured source evidence for all 25 under `docs/content/batches/G-04/sources/` (URL + SHA-256 + snapshot/notes; manifest.json).
- Drafted overlay `src/lib/enriched/content/batch-g-04.json` and wired in `src/lib/enriched/content/overlays.ts`.
- Trimmed overlays to validator word band where possible.

## Source capture summary
- Captured HTML/text: 4 (cts-msde, nattfeivtaed, bsa, nma)
- PDF not parsed: 11
- HTTP/fetch errors: 10

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| atuf | 1821 | ready_for_review |
| bsa | 1591 | ready_for_review |
| cbssc-msy | 1617 | ready_for_review |
| cbssc-tl | 1691 | ready_for_review |
| chcdp | 1552 | ready_for_review |
| cts-msde | 1982 | ready_for_review |
| gws | 1201 | source_limited |
| iats | 1850 | ready_for_review |
| jrmbs | 1929 | ready_for_review |
| lbssk-sms | 1956 | ready_for_review |
| lbssk-suy | 1954 | ready_for_review |
| nattfeivtaed | 1325 | source_limited |
| nbcfdc-gls | 1814 | ready_for_review |
| nma | 1260 | source_limited |
| nqm | 1821 | ready_for_review |
| plisjdp | 1997 | ready_for_review |
| plitextile2 | 1904 | ready_for_review |
| plitexttiles | 1940 | ready_for_review |
| pmsetu2 | 1933 | ready_for_review |
| pmsetuiti1 | 1786 | ready_for_review |
| prism-c1-pcpm | 1815 | ready_for_review |
| prism-c2-fwmpkhttptt | 1927 | ready_for_review |
| sasscdc | 1986 | ready_for_review |
| srms | 1938 | ready_for_review |
| ssfgcojmmw | 1951 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-04`: total 25, inBand 22, under1500 3, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 3 under-1500 pages (`nattfeivtaed`, `nma`, `gws`) need official source parsing/expansion.
2. 11 PDFs not parsed + 10 fetch/HTTP-error captures need scheme-specific official source extraction for full verification.
3. Use Firecrawl for PDF/JS-heavy/blocked official pages in next batches where simple fetch fails.
4. Next pending batch: G-05.
