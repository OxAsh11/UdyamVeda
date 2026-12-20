# G-32 Batch Report

**Date:** 2026-12-18
**Batch:** G-32 (Wave 1, guides) — 25 pages
**Status:** completed (12 ready_for_review, 13 source_limited)

## Scope
Mizoram / Nagaland / Odisha / Punjab / Rajasthan / Sikkim / Tamil Nadu mixed schemes (25).

## Source capture summary
- Captured HTML/text: 1
- PDF not parsed: 16
- HTTP errors: 4
- Fetch errors: 4

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| adbpae | 1858 | ready_for_review |
| afqe | 1887 | ready_for_review |
| beds | 1319 | source_limited |
| cmmfi | 1850 | ready_for_review |
| cpyr | 1397 | source_limited |
| dccbfpl | 1308 | source_limited |
| dccbfwe | 1210 | source_limited |
| dccbssi | 1313 | source_limited |
| dccvfrmc | 1332 | source_limited |
| dsmfc | 1304 | source_limited |
| gstn | 1268 | source_limited |
| hea | 1253 | source_limited |
| imspesy | 1616 | ready_for_review |
| mbkhhs | 1261 | source_limited |
| mhvs-sebs | 1507 | ready_for_review |
| mmvyjsy | 1584 | ready_for_review |
| saisoarracgf | 1964 | ready_for_review |
| samsmemd | 1799 | ready_for_review |
| scdf | 1493 | source_limited |
| sogiafcoae-gs | 1420 | source_limited |
| sogiafcoae-oms | 1364 | source_limited |
| syss | 1673 | ready_for_review |
| taa | 1992 | ready_for_review |
| tkspbocwwb | 1722 | ready_for_review |
| tuk-sept | 1590 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-32`: total 25, inBand 12, under1500 13, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Notes / fixes
- Fixed 3 overlays (`adbpae`, `afqe`, `imspesy`) that had <8 FAQs by adding factual official-portal/checklist FAQs (no invented numbers/dates), then re-trimmed to <=2000.

## Blockers / next
1. 13 under-1500 pages need official source extraction to expand without padding.
2. 16 PDF-not-parsed, 4 HTTP-error, 4 fetch-error captures (several shared/generic hashes) need accessible extraction for fact verification.
3. Next pending batch: G-33.
