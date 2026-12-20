# G-16 Batch Report

**Date:** 2026-12-17
**Batch:** G-16 (Wave 1, guides) — 24 pages
**Status:** completed (24 ready_for_review, 0 source_limited)

## Scope
Puducherry PIPDIC / Goa / Karnataka mixed schemes (24).

## Source capture summary
- Captured HTML/text: 9 (several same generic PIPDIC portal page)
- PDF not parsed: 11
- Fetch errors: 4

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| ess-2017 | 1541 | ready_for_review |
| ficiprrs | 1523 | ready_for_review |
| gfihrtp | 1802 | ready_for_review |
| gscims | 1593 | ready_for_review |
| gsemds | 1537 | ready_for_review |
| gsfiicps | 1736 | ready_for_review |
| gslwi-sifc | 1545 | ready_for_review |
| gslwis-sed | 1731 | ready_for_review |
| gslwis-ssdrc | 1751 | ready_for_review |
| gslwis-stairpl | 1725 | ready_for_review |
| kdc | 1662 | ready_for_review |
| kkn-ifse | 1631 | ready_for_review |
| rsimp | 1531 | ready_for_review |
| sagb-ac | 1650 | ready_for_review |
| sagb-bc | 1631 | ready_for_review |
| sascste | 1729 | ready_for_review |
| sawh | 1596 | ready_for_review |
| sawemu | 1762 | ready_for_review |
| sesip | 1644 | ready_for_review |
| sfssimsis | 1637 | ready_for_review |
| sfwemun | 1755 | ready_for_review |
| stfagb | 1770 | ready_for_review |
| stra | 1598 | ready_for_review |
| sws-pipdic | 1625 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-16`: total 24, inBand 24, under1500 0, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 11 PDF-not-parsed and 4 fetch-error captures need accessible extraction for fact verification.
2. Several captures are generic PIPDIC portal page (not scheme-specific).
3. Next pending batch: G-17.
