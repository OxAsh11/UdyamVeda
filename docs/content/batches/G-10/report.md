# G-10 Batch Report

**Date:** 2026-12-17
**Batch:** G-10 (Wave 1, guides) — 25 pages
**Status:** completed (23 ready_for_review, 2 source_limited)

## Scope
Gujarat Industries & Mines / SFA / SAMS etc. — 25 schemes.

## Source capture summary
- Captured HTML/text: 0
- Fetch errors: 25

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aqc | 1794 | ready_for_review |
| samsmeapc | 1755 | ready_for_review |
| samsmeapr | 1699 | ready_for_review |
| samsmearm | 1501 | ready_for_review |
| samsmeasc | 1706 | ready_for_review |
| samsmeata | 1540 | ready_for_review |
| samsmecgt | 1652 | ready_for_review |
| samsmecis | 1949 | ready_for_review |
| samsmeict | 1434 | source_limited |
| samsmeis | 1862 | ready_for_review |
| samsmeisss | 1844 | ready_for_review |
| samsmerse | 1752 | ready_for_review |
| samsmesme | 1547 | ready_for_review |
| samsmezed | 1496 | source_limited |
| setcmamsme | 1856 | ready_for_review |
| setcmsuc | 1903 | ready_for_review |
| setcmssdc | 1965 | ready_for_review |
| setcmstbc | 1967 | ready_for_review |
| setctfes | 1700 | ready_for_review |
| sfailfcs | 1875 | ready_for_review |
| sfailfeed | 1826 | ready_for_review |
| sfalp | 1611 | ready_for_review |
| sfasisa | 1607 | ready_for_review |
| sfasiss | 1507 | ready_for_review |
| sfatm | 1697 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-10`: total 25, inBand 23, under1500 2, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 2 under-1500 pages need source-backed expansion.
2. All 25 source captures failed fetch (portal/PDF access) — need accessible source extraction for full verification.
3. Next pending batch: G-11.
