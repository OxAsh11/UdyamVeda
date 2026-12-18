# G-21 Batch Report

**Date:** 2026-12-17
**Batch:** G-21 (Wave 1, guides) — 25 pages
**Status:** completed (15 ready_for_review, 10 source_limited)

## Scope
Uttarakhand mixed schemes (25).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 0
- Fetch errors: 25

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| copy-of-uksp | 1526 | ready_for_review |
| eadp | 1069 | source_limited |
| ecscst | 1489 | source_limited |
| gputpuk | 1892 | ready_for_review |
| hohuk | 1277 | source_limited |
| ldyuk | 1496 | source_limited |
| mmsy-uk | 1592 | ready_for_review |
| mmsyasnu | 1581 | ready_for_review |
| opa | 1715 | ready_for_review |
| orrkauk | 1651 | ready_for_review |
| pdduvgsp | 1253 | source_limited |
| pepiea | 1509 | ready_for_review |
| psc | 1572 | ready_for_review |
| rbisuk | 1828 | ready_for_review |
| sbhs | 1195 | source_limited |
| sdpuk | 1656 | ready_for_review |
| u25ac | 1191 | source_limited |
| ueoedc | 1220 | source_limited |
| ukmiip | 1733 | ready_for_review |
| ukmsmep2023 | 1841 | ready_for_review |
| ukoy | 1634 | ready_for_review |
| ukteps | 1694 | ready_for_review |
| usstc | 1284 | source_limited |
| uttbrr | 1445 | source_limited |
| vcsgpsyuk | 1688 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-21`: total 25, inBand 15, under1500 10, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 10 under-1500 pages need official source extraction to expand without padding.
2. All 25 source captures failed fetch — need accessible PDF/portal extraction for fact verification.
3. Next pending batch: G-22.
