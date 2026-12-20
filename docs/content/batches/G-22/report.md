# G-22 Batch Report

**Date:** 2026-12-17
**Batch:** G-22 (Wave 1, guides) — 25 pages
**Status:** completed (24 ready_for_review, 1 source_limited)

## Scope
Uttarakhand / Bihar / other mixed schemes (25).

## Source capture summary
- Captured HTML/text: 1 (pissuk)
- PDF not parsed: 7
- Fetch errors: 17

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| bis | 1664 | ready_for_review |
| bmsmeprs | 1689 | ready_for_review |
| bmsmeps | 1701 | ready_for_review |
| bmsmesccs | 1549 | ready_for_review |
| bmsmesgst | 1782 | ready_for_review |
| bmsmewcs | 1553 | ready_for_review |
| bmsmewwas | 1813 | ready_for_review |
| chc | 1756 | ready_for_review |
| cis | 1698 | ready_for_review |
| daynulmshguk | 1913 | ready_for_review |
| daynulsepuk | 1855 | ready_for_review |
| ees | 1716 | ready_for_review |
| fmh | 1646 | ready_for_review |
| fssm | 1687 | ready_for_review |
| ismpsistl | 1701 | ready_for_review |
| ismpsscis | 1560 | ready_for_review |
| ismpssd | 1514 | ready_for_review |
| ismpssee | 1658 | ready_for_review |
| ismpsspr | 1653 | ready_for_review |
| ismpsssqc | 1693 | ready_for_review |
| ismpsswcec | 1604 | ready_for_review |
| ota-sfi | 1785 | ready_for_review |
| pissuk | 1512 | ready_for_review |
| sdrfs | 1500 | ready_for_review |
| tpgftcw | 1365 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-22`: total 25, inBand 24, under1500 1, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. `tpgftcw` under 1500 (1365) — source-limited; needs official source extraction to expand without padding.
2. 7 PDF-not-parsed and 17 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-23.
