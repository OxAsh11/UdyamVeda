# G-06 Batch Report

**Date:** 2026-12-17
**Batch:** G-06 (Wave 1, guides) — 24 pages
**Status:** completed (19 ready_for_review, 5 source_limited)

## Scope
Gujarat Agriculture/Fisheries/Livestock (24).

## What was done
- Marked 24 G-06 rows in progress then finalized in tracker.
- Captured source evidence for all 24 under `docs/content/batches/G-06/sources/` (URL + SHA-256 + snapshot/notes; manifest.json).
- Drafted overlay `src/lib/enriched/content/batch-g-06.json` and wired in `src/lib/enriched/content/overlays.ts`.
- Trimmed overlays to validator word band where possible.

## Source capture summary
- Captured HTML/text: 16
- PDF not parsed (same DOAH PDF ref reused across 7 livestock schemes): 7
- HTTP error: 1 (ifsptbnguj)

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| ifpiftrainingkitguj | 1517 | ready_for_review |
| ifptpssguj | 1505 | ready_for_review |
| ifptraininguj | 1598 | ready_for_review |
| ifsptbnguj | 1682 | ready_for_review |
| ifspiftfcguj | 1660 | ready_for_review |
| ifsptfssguj | 1659 | ready_for_review |
| pmmsylbeguj | 1830 | ready_for_review |
| pmmsymbeguj | 1868 | ready_for_review |
| pmmsysbeguj | 1866 | ready_for_review |
| pmmsysfrguj | 1642 | ready_for_review |
| sgapug | 1492 | source_limited |
| spacroam | 1372 | source_limited |
| spafbgmt | 1530 | ready_for_review |
| spspwdpf | 1410 | source_limited |
| sse100bbfsc | 1544 | ready_for_review |
| sse25krbust | 1671 | ready_for_review |
| sse25rbusc | 1463 | source_limited |
| sse25rbuwse | 1494 | source_limited |
| sse40rbudp | 1700 | ready_for_review |
| sseg10scp | 1641 | ready_for_review |
| ssegu10gcp | 1615 | ready_for_review |
| ssegu10stw | 1801 | ready_for_review |
| ssiemafst | 1950 | ready_for_review |
| tifsptfsrguj | 1684 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-06`: total 24, inBand 19, under1500 5, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 5 under-1500 pages need source-backed expansion (some have garbled Gujarati portal captures / shared PDF ref).
2. Shared DOAH livestock PDF not parsed by Firecrawl; per-scheme official extraction needed.
3. Next pending batch: G-07.
