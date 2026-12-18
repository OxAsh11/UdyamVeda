# G-23 Batch Report

**Date:** 2026-12-17
**Batch:** G-23 (Wave 1, guides) — 25 pages
**Status:** completed (21 ready_for_review, 4 source_limited)

## Scope
West Bengal / mixed schemes (25).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 9
- Fetch errors: 16

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aihw | 1281 | source_limited |
| ismpswed | 1632 | ready_for_review |
| ismpswfwa | 1666 | ready_for_review |
| ksp | 1749 | ready_for_review |
| otsnpa | 1631 | ready_for_review |
| saipcar | 1621 | ready_for_review |
| saipibeci | 1505 | ready_for_review |
| saipicetp | 1644 | ready_for_review |
| saipispss | 1651 | ready_for_review |
| saiprsd | 1644 | ready_for_review |
| syssr | 1614 | ready_for_review |
| wbafbsfs | 1421 | source_limited |
| wbafbssdm | 1448 | source_limited |
| wbisaito | 1654 | ready_for_review |
| wbisaige | 1613 | ready_for_review |
| wbiscu | 1524 | ready_for_review |
| wbisistl | 1674 | ready_for_review |
| wbisps | 1490 | source_limited |
| wbisrsdrf | 1644 | ready_for_review |
| wbtisiee | 1598 | ready_for_review |
| wbtisrsdre | 1698 | ready_for_review |
| wbtisscis | 1721 | ready_for_review |
| wbtisswcec | 1754 | ready_for_review |
| wbtiswed | 1777 | ready_for_review |
| wbtiswfflcm | 1772 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-23`: total 25, inBand 21, under1500 4, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 4 under-1500 pages need official source extraction to expand without padding.
2. 9 PDF-not-parsed and 16 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-24.
