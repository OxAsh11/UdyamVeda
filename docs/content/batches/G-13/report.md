# G-13 Batch Report

**Date:** 2026-12-17
**Batch:** G-13 (Wave 1, guides) — 25 pages
**Status:** completed (11 ready_for_review, 14 source_limited)

## Scope
Haryana/Rajasthan/MP/Kerala/Punjab/Maharashtra/TN mixed state schemes (25).

## Source capture summary
- Captured HTML/text: 6
- PDF not parsed: 9
- Fetch/HTTP errors: 10

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aewc-mesifai-vi | 1746 | ready_for_review |
| aipps-mesifai-vi | 1695 | ready_for_review |
| ata-mesifa-cii | 1735 | ready_for_review |
| cecdcs | 1467 | source_limited |
| cis-mesifa-cii | 1782 | ready_for_review |
| cis5aciskr-mesifai | 1772 | ready_for_review |
| dbraeass | 1500 | ready_for_review |
| edp-dc | 1262 | source_limited |
| fasuseiahsri-mp | 1352 | source_limited |
| gccsa-dc | 1235 | source_limited |
| giaiacinpsc | 1313 | source_limited |
| gmmacl-dc | 1371 | source_limited |
| gmmacl-ds | 1622 | ready_for_review |
| gspaa-dfwasaofbc | 1702 | ready_for_review |
| gspmsfv | 1830 | ready_for_review |
| gsis-icfsfpu | 1779 | ready_for_review |
| gsrmp-dc | 1196 | source_limited |
| gssa-ds | 1295 | source_limited |
| mgioeca | 1493 | source_limited |
| mupssee | 1473 | source_limited |
| opetfesime-mp | 1537 | ready_for_review |
| rsseehmsie-mp | 1492 | source_limited |
| sfacohcssefc | 1315 | source_limited |
| srmp | 1372 | source_limited |
| ts-ds | 1320 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-13`: total 25, inBand 11, under1500 14, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 14 under-1500 pages need source-backed expansion (many PDF-not-parsed / fetch errors).
2. 9 PDFs not parsed + 10 fetch/HTTP errors need accessible extraction.
3. Next pending batch: G-14.
