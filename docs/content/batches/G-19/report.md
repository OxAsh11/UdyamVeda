# G-19 Batch Report

**Date:** 2026-12-17
**Batch:** G-19 (Wave 1, guides) — 24 pages
**Status:** completed (15 ready_for_review, 9 source_limited)

## Scope
Goa/Uttarakhand mixed schemes (24).

## Source capture summary
- Captured HTML/text: 0
- PDF not parsed: 10
- Fetch errors: 14

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| acg | 1225 | source_limited |
| acsuk | 1261 | source_limited |
| acuk | 1205 | source_limited |
| aikmkue | 1061 | source_limited |
| asfm | 1297 | source_limited |
| bmf | 1174 | source_limited |
| bpy | 1642 | ready_for_review |
| dduskky | 1554 | ready_for_review |
| ebfuk | 1361 | source_limited |
| erky | 1512 | ready_for_review |
| giaspfammwshg | 1999 | ready_for_review |
| gtvtswsawwws | 1951 | ready_for_review |
| lpt-gbocwwb | 1702 | ready_for_review |
| mbp | 1220 | source_limited |
| mcty | 1698 | ready_for_review |
| mddpu | 1514 | ready_for_review |
| sgmfapetobmp | 1754 | ready_for_review |
| spctgitidsde | 1743 | ready_for_review |
| sstvsielwccrr | 1637 | ready_for_review |
| tdp-mdtlhv | 1702 | ready_for_review |
| tdp-ptt | 1573 | ready_for_review |
| tdp-tccp | 1555 | ready_for_review |
| tgcs | 1548 | ready_for_review |
| tpedb | 1252 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-19`: total 24, inBand 15, under1500 9, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 9 under-1500 pages are thin source/base records; need official source extraction to expand without padding.
2. 10 PDF-not-parsed and 14 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-20.
