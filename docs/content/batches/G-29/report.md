# G-29 Batch Report

**Date:** 2026-12-18
**Batch:** G-29 (Wave 1, guides) — 25 pages
**Status:** completed (16 ready_for_review, 9 source_limited)

## Scope
Goa / Karnataka mixed schemes (25).

## Source capture summary
- Captured HTML/text: 6 (some KSPDC pages share same captured-page hash / generic content)
- PDF not parsed: 12
- Fetch errors: 7

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| asha | 1731 | ready_for_review |
| atpm | 1366 | source_limited |
| brg | 1808 | ready_for_review |
| byea | 1687 | ready_for_review |
| dlsk | 1389 | source_limited |
| ess | 1964 | ready_for_review |
| isfsr | 1368 | source_limited |
| iss | 1724 | ready_for_review |
| issscste | 1849 | ready_for_review |
| ksmsmerrs | 1854 | ready_for_review |
| kssk | 1471 | source_limited |
| kvy-k | 1594 | ready_for_review |
| mas | 1339 | source_limited |
| ofoe | 1899 | ready_for_review |
| pksk | 1379 | source_limited |
| rrsdmsmecpu | 1746 | ready_for_review |
| scds | 1533 | ready_for_review |
| sisnhe | 1972 | ready_for_review |
| slswe | 1778 | ready_for_review |
| smmgnu | 1744 | ready_for_review |
| ss-k | 1403 | source_limited |
| ssmm | 1460 | source_limited |
| ssshgm | 1624 | ready_for_review |
| ssws | 1226 | source_limited |
| ttcss | 1642 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-29`: total 25, inBand 16, under1500 9, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 9 under-1500 pages need official source extraction to expand without padding.
2. 12 PDF-not-parsed, 7 fetch-error, and generic/shared captured HTML need accessible extraction for fact verification.
3. Next pending batch: G-30.
