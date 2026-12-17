# G-09 Batch Report

**Date:** 2026-12-17
**Batch:** G-09 (Wave 1, guides) — 25 pages
**Status:** completed (22 ready_for_review, 3 source_limited)

## Scope
Gujarat Industries & Mines / Social Justice / Labour / Education (mixed) — 25 schemes.

## Source capture summary
- Captured HTML/text: 6
- PDF not parsed: 1 (ncls)
- Fetch errors: 18

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| gtccs | 1692 | ready_for_review |
| gtccsliu | 1670 | ready_for_review |
| gtcis | 1651 | ready_for_review |
| gtcisliu | 1650 | ready_for_review |
| gtcpaliu | 1812 | ready_for_review |
| gtcptsliu | 1798 | ready_for_review |
| gtpasjliu | 1615 | ready_for_review |
| gtppa | 1813 | ready_for_review |
| gtppts | 1808 | ready_for_review |
| hmp | 1763 | ready_for_review |
| hrs-g | 1611 | ready_for_review |
| hrs-g2 | 1807 | ready_for_review |
| jgvy | 1679 | ready_for_review |
| mdameao | 1360 | source_limited |
| mdameni | 1721 | ready_for_review |
| mgpss | 1479 | source_limited |
| mky-gujarat | 1675 | ready_for_review |
| ncls | 1175 | source_limited |
| pltgpa-eek | 1730 | ready_for_review |
| sarderd | 1531 | ready_for_review |
| sfafii | 1863 | ready_for_review |
| sfasiepap | 1731 | ready_for_review |
| sfasiis | 1573 | ready_for_review |
| sfasipsf | 1667 | ready_for_review |
| sfasisd | 1838 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-09`: total 25, inBand 22, under1500 3, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 3 under-1500 pages need source-backed expansion.
2. 18 fetch-failed + 1 PDF-not-parsed source captures need accessible extraction.
3. Next pending batch: G-10.
