# G-20 Batch Report

**Date:** 2026-12-17
**Batch:** G-20 (Wave 1, guides) — 25 pages
**Status:** completed (13 ready_for_review, 12 source_limited)

## Scope
Uttarakhand / other mixed schemes (25).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 0
- Fetch errors: 25

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aseeuk | 1564 | ready_for_review |
| ashswwwuk | 1591 | ready_for_review |
| dpitda | 1483 | source_limited |
| etfuktdb | 1622 | ready_for_review |
| fatyg | 1541 | ready_for_review |
| ffds | 1532 | ready_for_review |
| fishfarminguk | 1317 | source_limited |
| fpvam | 1442 | source_limited |
| gcrsppsureda | 1399 | source_limited |
| gcrsureda | 1544 | ready_for_review |
| ilpcpmppe | 1460 | source_limited |
| imsmesaiaplsk | 1515 | ready_for_review |
| ipscrs | 1659 | ready_for_review |
| iticitda | 1591 | ready_for_review |
| itpaitda | 1336 | source_limited |
| lfrowam | 1342 | source_limited |
| lopsd | 1269 | source_limited |
| lopssc | 1399 | source_limited |
| lopsst | 1304 | source_limited |
| mssyureda | 1782 | ready_for_review |
| phm | 1541 | ready_for_review |
| ppmpvaappfigs | 1769 | ready_for_review |
| sessct | 1364 | source_limited |
| slafpwd | 1366 | source_limited |
| ttuktdb | 1728 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-20`: total 25, inBand 13, under1500 12, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 12 under-1500 pages are thin source/base records; need official source extraction to expand without padding.
2. All 25 source captures failed fetch — need accessible PDF/portal extraction for fact verification.
3. Next pending batch: G-21.
