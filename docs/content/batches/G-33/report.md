# G-33 Batch Report

**Date:** 2026-12-19
**Batch:** G-33 (Wave 1, guides) — 22 pages
**Status:** completed (17 ready_for_review, 5 source_limited)

## Scope
Tamil Nadu / Telangana / Tripura mixed schemes (22). Final G (guide) batch.

## Source capture summary
- Captured HTML/text: 2
- PDF not parsed: 9
- Fetch errors: 11

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aabcs | 1760 | ready_for_review |
| beis | 1799 | ready_for_review |
| btehabwodap | 1241 | source_limited |
| fatngo | 1412 | source_limited |
| gqcrc | 1814 | ready_for_review |
| gs-tn | 1316 | source_limited |
| ltpts | 1811 | ready_for_review |
| megp | 1890 | ready_for_review |
| mfal | 1200 | source_limited |
| msme-stes | 1711 | ready_for_review |
| needs | 1954 | ready_for_review |
| peaceap | 1762 | ready_for_review |
| peacedea | 1944 | ready_for_review |
| peaceifiear | 1967 | ready_for_review |
| peacetp | 1735 | ready_for_review |
| ps-tn | 1979 | ready_for_review |
| rsdarc | 1906 | ready_for_review |
| sacipsctmrgiia | 1992 | ready_for_review |
| scs | 1434 | source_limited |
| sfacfippr | 1964 | ready_for_review |
| sffrfse | 1982 | ready_for_review |
| uyegp | 1953 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-33`: total 22, inBand 17, under1500 5, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Notes / fixes
- Fixed `scs` overlay (<8 FAQs) by adding a factual official-portal FAQ (no invented numbers/dates); page remains `source_limited` (under 1500).

## Blockers / next
1. 5 under-1500 pages need official source extraction to expand without padding.
2. 9 PDF-not-parsed and 11 fetch-error captures need accessible extraction for fact verification.
3. G batches complete. Next pending batch: R-01 (Wave 2 reviewed).
