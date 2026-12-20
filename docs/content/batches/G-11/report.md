# G-11 Batch Report

**Date:** 2026-12-17
**Batch:** G-11 (Wave 1, guides) — 25 pages
**Status:** completed (17 ready_for_review, 8 source_limited)

## Scope
Gujarat Industries & Mines / SFA / Tribal / Social Justice / Manav Garima cluster — 25 schemes.

## Source capture summary
- Captured HTML/text: 8
- PDF not parsed: 1 (skvk2)
- Fetch errors: 16

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| bsg | 1405 | source_limited |
| dfsbnsfdc | 1206 | source_limited |
| manavgarimaguj | 1444 | source_limited |
| manavgarimaminorityguj | 1429 | source_limited |
| manavgarimandguj | 1600 | ready_for_review |
| mgy | 1761 | ready_for_review |
| msgbcdc | 1756 | ready_for_review |
| msydaadc | 1335 | source_limited |
| msyggvn | 1485 | source_limited |
| msygntdnt | 1664 | ready_for_review |
| msygskvn | 1604 | ready_for_review |
| msygtkdc | 1441 | source_limited |
| saceiasre | 1902 | ready_for_review |
| saceicbspv | 1974 | ready_for_review |
| saceidge | 1906 | ready_for_review |
| saceieif | 1921 | ready_for_review |
| saepaep | 1966 | ready_for_review |
| saepegp | 1999 | ready_for_review |
| sbsdaadc | 1261 | source_limited |
| sfailfis | 1772 | ready_for_review |
| sfailfrsd | 1786 | ready_for_review |
| sfasisssis | 1527 | ready_for_review |
| skvk2 | 1573 | ready_for_review |
| taspa | 1847 | ready_for_review |
| vkvvs-swas | 1940 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-11`: total 25, inBand 17, under1500 8, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 8 under-1500 pages need source-backed expansion.
2. 16 fetch-failed + 1 PDF-not-parsed captures need accessible extraction.
3. Next pending batch: G-12.
