# G-25 Batch Report

**Date:** 2026-12-17
**Batch:** G-25 (Wave 1, guides) — 25 pages
**Status:** completed (18 ready_for_review, 7 source_limited)

## Scope
Haryana SC/BC welfare / HSDFDC schemes (25).

## Source capture summary
- Captured HTML/text: 19
- Fetch errors: 6

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aapd | 1449 | source_limited |
| dfshsfdc | 1866 | ready_for_review |
| gbshr | 1558 | ready_for_review |
| isshsfdc | 1770 | ready_for_review |
| jbcmcshsfdc | 1893 | ready_for_review |
| lvsh | 1841 | ready_for_review |
| maynskfdc-h | 1670 | ready_for_review |
| mcfnskfdc-h | 1509 | ready_for_review |
| mfs-cl1mc | 1480 | source_limited |
| mfs-cl2mc | 1523 | ready_for_review |
| mkyh | 1517 | ready_for_review |
| msybc | 1455 | source_limited |
| msynskfdc-h | 1631 | ready_for_review |
| pfs-hsfdc | 1493 | source_limited |
| pfshsfdc | 1685 | ready_for_review |
| pseshsfdc | 1804 | ready_for_review |
| pvcppd | 1511 | ready_for_review |
| sbstspddsy | 1888 | ready_for_review |
| sdbppd | 1534 | ready_for_review |
| sdyp | 1601 | ready_for_review |
| siupd | 1480 | source_limited |
| srshsfdc | 1805 | ready_for_review |
| ssbc | 1355 | source_limited |
| sstlsbc | 1471 | source_limited |
| ssyh | 1764 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-25`: total 25, inBand 18, under1500 7, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 7 under-1500 pages need official source extraction to expand without padding.
2. 6 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-26.
