# G-24 Batch Report

**Date:** 2026-12-17
**Batch:** G-24 (Wave 1, guides) — 25 pages
**Status:** completed (22 ready_for_review, 3 source_limited)

## Scope
West Bengal / Fisheries (Haryana/others) mixed schemes (25).

## Source capture summary
- Captured HTML/text: 6
- PDF not parsed: 6
- Fetch errors: 13

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| enffhr | 1505 | ready_for_review |
| gs-west-bengal | 1339 | source_limited |
| itsys | 1478 | source_limited |
| mcwibs | 1993 | ready_for_review |
| mffmpc2td | 1951 | ready_for_review |
| mffmpc8tds | 1955 | ready_for_review |
| nssgbcdc | 1387 | source_limited |
| pmmsycrmhr | 1638 | ready_for_review |
| qcas | 1752 | ready_for_review |
| sa | 1789 | ready_for_review |
| sdh | 1642 | ready_for_review |
| sffppc | 1583 | ready_for_review |
| sfifsawa | 1576 | ready_for_review |
| sfiffwa | 1584 | ready_for_review |
| sfipcs | 1598 | ready_for_review |
| sfipcsom | 1599 | ready_for_review |
| sfipcsomc | 1582 | ready_for_review |
| sfipcsomtc | 1559 | ready_for_review |
| sfrv | 1925 | ready_for_review |
| slisc | 1841 | ready_for_review |
| tes | 1836 | ready_for_review |
| wbisscis | 1539 | ready_for_review |
| wbissqi | 1530 | ready_for_review |
| wbistpais | 1641 | ready_for_review |
| wbiswed | 1561 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-24`: total 25, inBand 22, under1500 3, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 3 under-1500 pages need official source extraction to expand without padding.
2. 6 PDF-not-parsed and 13 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-25.
