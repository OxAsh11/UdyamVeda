# G-27 Batch Report

**Date:** 2026-12-17
**Batch:** G-27 (Wave 1, guides) — 25 pages
**Status:** completed (19 ready_for_review, 6 source_limited)

## Scope
Haryana / Jharkhand mixed schemes (25).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 0
- Fetch errors: 25

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aksmsy | 1352 | source_limited |
| etsy | 1454 | source_limited |
| fsppv | 1220 | source_limited |
| ipsacesw | 1511 | ready_for_review |
| ipsacispg | 1504 | ready_for_review |
| ipsaeusd | 1509 | ready_for_review |
| ipsafcis | 1505 | ready_for_review |
| ipsafmsme | 1601 | ready_for_review |
| ipsais | 1520 | ready_for_review |
| ipsapiea | 1530 | ready_for_review |
| ipsaprtmr | 1508 | ready_for_review |
| ipsaqc | 1514 | ready_for_review |
| ipsasmerctse | 1552 | ready_for_review |
| ipsfaci | 1734 | ready_for_review |
| ipsfob | 1504 | ready_for_review |
| ipsftsvmu | 1795 | ready_for_review |
| ipshaaciec | 1550 | ready_for_review |
| ipshacihh | 1540 | ready_for_review |
| ipsidev | 1539 | ready_for_review |
| ipsile | 1521 | ready_for_review |
| ipstsaists | 1510 | ready_for_review |
| ipszed | 1514 | ready_for_review |
| mkku | 1282 | source_limited |
| mnmkvpsy | 1276 | source_limited |
| rksy | 1491 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-27`: total 25, inBand 19, under1500 6, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 6 under-1500 pages need official source extraction to expand without padding.
2. All 25 source captures failed fetch — need accessible PDF/portal extraction for fact verification.
3. Next pending batch: G-28.
