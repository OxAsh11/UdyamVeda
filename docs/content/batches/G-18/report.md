# G-18 Batch Report

**Date:** 2026-12-17
**Batch:** G-18 (Wave 1, guides) — 25 pages
**Status:** completed (24 ready_for_review, 1 source_limited)

## Scope
Goa (Commercial Taxes/DITC etc.) mixed schemes (25).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 17
- Fetch errors: 8

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| ccs-goa | 1684 | ready_for_review |
| intss | 1626 | ready_for_review |
| iss-goa | 1539 | ready_for_review |
| lbuars | 1506 | ready_for_review |
| lrsgd | 1571 | ready_for_review |
| lrss | 1619 | ready_for_review |
| mgs-goa | 1547 | ready_for_review |
| mssfsbu | 1581 | ready_for_review |
| pfrs | 1634 | ready_for_review |
| plgsfsbu | 1531 | ready_for_review |
| pss-goa | 1585 | ready_for_review |
| qcrs | 1572 | ready_for_review |
| radrs | 1532 | ready_for_review |
| resolpops | 1537 | ready_for_review |
| rsdss | 1521 | ready_for_review |
| scs-goa | 1466 | source_limited |
| sdfrs | 1596 | ready_for_review |
| sdps | 1604 | ready_for_review |
| sdrs | 1528 | ready_for_review |
| sias | 1531 | ready_for_review |
| spss-goa | 1548 | ready_for_review |
| srs-goa | 1508 | ready_for_review |
| sss-goa | 1536 | ready_for_review |
| tfapps | 1571 | ready_for_review |
| trs-goa | 1532 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS (after separate fix to G-17 keyTerms schema shape).
- `node scripts/check-guide-content.mjs --batch G-18`: total 25, inBand 24, under1500 1, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. `scs-goa` under 1500 (1466) — source-limited; needs official source extraction for expansion without padding.
2. 17 PDF-not-parsed and 8 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-19.
