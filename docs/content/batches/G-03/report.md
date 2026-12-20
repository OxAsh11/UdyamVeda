# G-03 Batch Report

**Date:** 2026-12-17
**Batch:** G-03 (Wave 1, guides) — 25 pages
**Status:** completed (17 ready_for_review, 8 source_limited)

## Scope
MSME (14), Ministry of Mines (1), Ministry of Minority Affairs (1), MNRE (1), DoPPW (2), MoPSW (2), Ministry of Power (1), Ministry of Science and Technology (3).

## What was done
- Marked 25 G-03 rows in progress then finalized in tracker.
- Captured source evidence for all 25 under `docs/content/batches/G-03/sources/` (URL + SHA-256 + snapshot/notes; manifest.json).
- Drafted overlay `src/lib/enriched/content/batch-g-03.json` and wired in `src/lib/enriched/content/overlays.ts`.
- Trimmed overlays to validator word band where possible.

## Source capture summary
- Captured HTML/text: 2 (tpmaepa, neca)
- PDF not parsed: 13
- HTTP/fetch errors: 10

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| a2ks | 1872 | ready_for_review |
| bio-ride | 1952 | ready_for_review |
| ctms | 1940 | ready_for_review |
| epcmrs | 1855 | ready_for_review |
| gvyoj | 1696 | ready_for_review |
| ics-cbfte | 1701 | ready_for_review |
| ics-mda | 1895 | ready_for_review |
| irdpp-rihrdu | 1946 | ready_for_review |
| isec | 1309 | source_limited |
| kvyoj | 1799 | ready_for_review |
| mmdas | 1759 | ready_for_review |
| msc | 1959 | ready_for_review |
| nga | 1388 | source_limited |
| naeg | 1448 | source_limited |
| neca | 1305 | source_limited |
| plinphespvm | 1957 | ready_for_review |
| pm-vikas | 1531 | ready_for_review |
| rmas | 1925 | ready_for_review |
| rmfgp | 1860 | ready_for_review |
| sprs | 1773 | ready_for_review |
| ssa-ssae | 1030 | source_limited |
| ssa-ssva | 1170 | source_limited |
| tfrs | 1838 | ready_for_review |
| tpmaepa | 1478 | source_limited |
| ipr | 1430 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-03`: total 25, inBand 17, under1500 8, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 8 under-1500 pages need official source parsing/expansion (mostly awards/scheme PDFs not parsed or fetch errors).
2. 13 PDFs not parsed + 10 fetch/HTTP-error captures need scheme-specific official source extraction for full fact verification.
3. Next pending batch: G-04.
