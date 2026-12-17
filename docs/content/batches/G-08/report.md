# G-08 Batch Report

**Date:** 2026-12-17
**Batch:** G-08 (Wave 1, guides) — 25 pages
**Status:** completed (21 ready_for_review, 4 source_limited)

## Scope
Gujarat Industries & Mines (Cluster/Dattopant Thengadi/BAUUY/Industrial Parks/Textile Policy) — 25 schemes.

## Source capture summary
- Captured HTML/text: 2 (cds-g, dtaiss)
- Fetch errors: 23 (ic.gujarat.gov.in PDFs/portals)

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| bauuyabii | 1561 | ready_for_review |
| bauuyadmse | 1460 | source_limited |
| bauuyadp | 1564 | ready_for_review |
| bauuyammpe | 1847 | ready_for_review |
| bauuyapcc | 1699 | ready_for_review |
| bauuyaqc | 1762 | ready_for_review |
| bauuyarmse | 1477 | source_limited |
| bauuyata | 1483 | source_limited |
| bauuycis | 1897 | ready_for_review |
| bauuyict | 1595 | ready_for_review |
| bauuyisms | 1903 | ready_for_review |
| bauuyisss | 1922 | ready_for_review |
| bauuysdpd | 1420 | source_limited |
| bauuyseat | 1930 | ready_for_review |
| bauuysme | 1508 | ready_for_review |
| bauuyzed | 1664 | ready_for_review |
| cds-g | 1798 | ready_for_review |
| dtaiss | 1646 | ready_for_review |
| faitfci | 1670 | ready_for_review |
| faitif | 1653 | ready_for_review |
| faitsd | 1652 | ready_for_review |
| gtpaqc | 1620 | ready_for_review |
| gtpascew | 1755 | ready_for_review |
| gtpasjw | 1616 | ready_for_review |
| gtpata | 1603 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-08`: total 25, inBand 21, under1500 4, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 4 under-1500 pages need source-backed expansion.
2. 23 fetch-failed source captures need accessible PDF/portal extraction for full verification.
3. Next pending batch: G-09.
