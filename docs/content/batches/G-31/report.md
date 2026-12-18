# G-31 Batch Report

**Date:** 2026-12-18
**Batch:** G-31 (Wave 1, guides) — 25 pages
**Status:** completed (22 ready_for_review, 3 source_limited)

## Scope
Maharashtra / Manipur mixed schemes (25).

## Source capture summary
- Captured HTML/text: 5
- PDF not parsed: 10
- HTTP errors: 6
- Fetch errors: 4

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| batcs | 1556 | ready_for_review |
| ciseesdshrhh | 1847 | ready_for_review |
| cisendtshcnhr | 1895 | ready_for_review |
| cmgta | 1744 | ready_for_review |
| csehrmu | 1842 | ready_for_review |
| csespatvasastca | 1809 | ready_for_review |
| cshhp | 1782 | ready_for_review |
| dbaaky | 1446 | source_limited |
| fpc | 1188 | source_limited |
| ipaslmumtp | 1938 | ready_for_review |
| irititpfa | 1807 | ready_for_review |
| ltltscosmuscp | 1547 | ready_for_review |
| mabvs | 1766 | ready_for_review |
| majvpvpy | 1695 | ready_for_review |
| marvs | 1773 | ready_for_review |
| mats | 1727 | ready_for_review |
| mcf | 1499 | source_limited |
| mcts | 1839 | ready_for_review |
| msws | 1959 | ready_for_review |
| pmtaispttshgosc | 1542 | ready_for_review |
| pseeads | 1991 | ready_for_review |
| ptstgk | 1509 | ready_for_review |
| ptvsme | 1815 | ready_for_review |
| sifwr | 1916 | ready_for_review |
| tls | 1726 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-31`: total 25, inBand 22, under1500 3, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 3 under-1500 pages need official source extraction to expand without padding.
2. 10 PDF-not-parsed, 6 HTTP-error, and 4 fetch-error captures need accessible extraction for fact verification.
3. Next pending batch: G-32.
