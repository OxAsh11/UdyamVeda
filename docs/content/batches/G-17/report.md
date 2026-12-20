# G-17 Batch Report

**Date:** 2026-12-17
**Batch:** G-17 (Wave 1, guides) — 25 pages
**Status:** completed (24 ready_for_review, 1 source_limited)

## Scope
Goa / Karnataka mixed schemes (25).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 19
- Fetch errors: 6

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| ciss | 1517 | ready_for_review |
| cissgd | 1514 | ready_for_review |
| cras | 1540 | ready_for_review |
| cwsiass | 1632 | ready_for_review |
| fafvrdfparfv | 1674 | ready_for_review |
| fasuccu | 1707 | ready_for_review |
| fasuofug | 1645 | ready_for_review |
| giceis | 1505 | ready_for_review |
| gslwis-stsd | 1718 | ready_for_review |
| gslwis-stuq | 1721 | ready_for_review |
| gslwis-sulms | 1710 | ready_for_review |
| ieclrms | 1530 | ready_for_review |
| ieplss-goa | 1589 | ready_for_review |
| igis | 1696 | ready_for_review |
| iitpes | 1581 | ready_for_review |
| iprrs | 1523 | ready_for_review |
| isrs | 1562 | ready_for_review |
| iss2008 | 1543 | ready_for_review |
| iss2017 | 2082 | source_limited |
| iwes | 1541 | ready_for_review |
| ppimses | 1531 | ready_for_review |
| scleses | 1539 | ready_for_review |
| sgrvp | 1504 | ready_for_review |
| subsidy-towards-upgradation-in-transportation-through-tracking-devices | 1743 | ready_for_review |
| tgsieis | 1531 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-17`: total 25, inBand 24, under1500 0, over2000 1, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. `iss2017` is over 2000 due to large base guide content; overlay trimmed but base remains over band (needs base-content trim/manual edit).
2. 19 PDF-not-parsed and 6 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-18.
