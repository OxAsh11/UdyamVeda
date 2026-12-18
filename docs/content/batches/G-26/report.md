# G-26 Batch Report

**Date:** 2026-12-17
**Batch:** G-26 (Wave 1, guides) — 25 pages
**Status:** completed (11 ready_for_review, 14 source_limited)

## Scope
Haryana / Puducherry / Tripura / others mixed schemes (25).

## Source capture summary
- Captured HTML/text: 7
- PDF not parsed: 6
- Fetch errors: 12

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| apepc | 1623 | ready_for_review |
| bdy | 1221 | source_limited |
| bms | 1701 | ready_for_review |
| bsp | 1797 | ready_for_review |
| cmswca | 1453 | source_limited |
| cssu | 1494 | source_limited |
| csusme-to | 1795 | ready_for_review |
| ddusy | 1794 | ready_for_review |
| majajuy | 1459 | source_limited |
| mapvuy | 1421 | source_limited |
| marry | 1658 | ready_for_review |
| mauyb | 1484 | source_limited |
| mmscvy | 1322 | source_limited |
| mmuyb | 1417 | source_limited |
| myuyb | 1451 | source_limited |
| sddpsa | 1741 | ready_for_review |
| sgeds | 1543 | ready_for_review |
| sjy | 1492 | source_limited |
| smtwoc | 1541 | ready_for_review |
| swchwf | 1373 | source_limited |
| tbsshsfdc | 1764 | ready_for_review |
| tlnskfdch | 1651 | ready_for_review |
| tls-cl1mc | 1420 | source_limited |
| tlsbc | 1448 | source_limited |
| tlscl2mc | 1441 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-26`: total 25, inBand 11, under1500 14, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 14 under-1500 pages need official source extraction to expand without padding.
2. 6 PDF-not-parsed and 12 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-27.
