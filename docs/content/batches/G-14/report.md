# G-14 Batch Report

**Date:** 2026-12-17
**Batch:** G-14 (Wave 1, guides) — 25 pages
**Status:** completed (20 ready_for_review, 5 source_limited)

## Scope
Tamil Nadu MES/Industries schemes (25).

## Source capture summary
- Captured HTML/text: 4 (edpedp, ecdhs, etftcacotdocs, mt-pudu)
- Fetch errors: 21

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| cisitites-mesifai | 1772 | ready_for_review |
| cisphpes-mesifai | 1748 | ready_for_review |
| cisscstwe-mesifai | 1752 | ready_for_review |
| ecdhs | 1340 | source_limited |
| edpedp | 1250 | source_limited |
| ei-mesifai | 1921 | ready_for_review |
| ei-mesifai-vi | 1740 | ready_for_review |
| etftcacotdocs | 1216 | source_limited |
| gefm-mesifai-sa-msme | 1709 | ready_for_review |
| gs-mesifai | 1723 | ready_for_review |
| gs-mesifai-vi | 1727 | ready_for_review |
| ids-mesifa-cii | 1732 | ready_for_review |
| infs-mesifai | 1660 | ready_for_review |
| is-mesifai | 1700 | ready_for_review |
| is-mesifai-vi | 1695 | ready_for_review |
| itpp-mesifai-sa-msme | 1635 | ready_for_review |
| mdsa-mesifai-vi | 1720 | ready_for_review |
| mt-pudu | 1378 | source_limited |
| oay-mesifai-sa-msme | 1466 | source_limited |
| oe-mesifai-sa-msme | 1787 | ready_for_review |
| oexp-mesifai-sa-msme | 1796 | ready_for_review |
| oscste-mesifai-sa-msme | 1769 | ready_for_review |
| rs-mesifai | 1605 | ready_for_review |
| spce-mesifa-cii | 1683 | ready_for_review |
| sqc-mesifai-vi | 1614 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-14`: total 25, inBand 20, under1500 5, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 5 under-1500 pages need source-backed expansion (thin base records / limited captured source text).
2. 21 fetch-failed captures need accessible source extraction (PDF/portal) for full verification.
3. Next pending batch: G-15.
