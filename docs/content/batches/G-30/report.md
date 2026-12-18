# G-30 Batch Report

**Date:** 2026-12-18
**Batch:** G-30 (Wave 1, guides) — 24 pages
**Status:** completed (20 ready_for_review, 4 source_limited)

## Scope
Karnataka / Madhya Pradesh / Maharashtra mixed schemes (24).

## Source capture summary
- Captured HTML/text: 4
- PDF not parsed: 16
- Fetch errors: 4

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| 25-ciss | 1757 | ready_for_review |
| cisci | 1761 | ready_for_review |
| cisciieefsfmmatp | 1845 | ready_for_review |
| cisciipfaetfeatwtwschbniapwpslscit | 1754 | ready_for_review |
| cise5msccahm | 1769 | ready_for_review |
| cisehhhatdl | 1738 | ready_for_review |
| cisenhmrsc | 1844 | ready_for_review |
| cisenrwc | 1840 | ready_for_review |
| cisewsagffm | 1853 | ready_for_review |
| cmrpvls | 1568 | ready_for_review |
| dbaky | 1563 | ready_for_review |
| edsc-st-wistem | 1982 | ready_for_review |
| fae-c | 1407 | source_limited |
| fdd | 1229 | source_limited |
| js-esdcv | 1536 | ready_for_review |
| maky | 1614 | ready_for_review |
| mgsvry | 1513 | ready_for_review |
| mkuy | 1556 | ready_for_review |
| mmsky | 1325 | source_limited |
| msy | 1557 | ready_for_review |
| myay-mp | 1936 | ready_for_review |
| myuy | 1588 | ready_for_review |
| s-esdp | 1652 | ready_for_review |
| spshs | 1202 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-30`: total 24, inBand 20, under1500 4, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 4 under-1500 pages need official source extraction to expand without padding.
2. 16 PDF-not-parsed and 4 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-31.
