# G-12 Batch Report

**Date:** 2026-12-17
**Batch:** G-12 (Wave 1, guides) — 24 pages
**Status:** completed (6 ready_for_review, 18 source_limited)

## Scope
Gujarat Social Justice & Empowerment / loan-support schemes (24).

## Source capture summary
- Captured HTML/text: 5
- Fetch errors: 19

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| 6islbse | 1227 | source_limited |
| dcs-tl | 1211 | source_limited |
| mfcvs | 1332 | source_limited |
| mfgntdnt | 1664 | ready_for_review |
| mfs-shg | 1385 | source_limited |
| mfsfshg | 1381 | source_limited |
| mfsgbcdc | 1301 | source_limited |
| msggvn | 1373 | source_limited |
| nssggvn | 1352 | source_limited |
| nsygtkdc | 1373 | source_limited |
| nsywgntdnt | 1604 | ready_for_review |
| pgtkvn | 1331 | source_limited |
| sbsggvn | 1522 | ready_for_review |
| sesg | 1239 | source_limited |
| sesnvmly | 1418 | source_limited |
| sestltf | 1346 | source_limited |
| somnk | 1355 | source_limited |
| ssboscbpbs | 1537 | ready_for_review |
| ssls-m | 1578 | ready_for_review |
| sssgbcdc | 1481 | source_limited |
| sssgtkdc | 1467 | source_limited |
| tlgntdnt | 1616 | ready_for_review |
| tlsbgtkvn | 1344 | source_limited |
| vlsy | 1330 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-12`: total 24, inBand 6, under1500 18, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 18 under-1500 pages are thin loan-scheme records; need official source PDF/portal extraction to expand without padding.
2. 19 fetch-failed captures need accessible source extraction.
3. Next pending batch: G-13.

