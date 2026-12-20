# G-15 Batch Report

**Date:** 2026-12-17
**Batch:** G-15 (Wave 1, guides) — 25 pages
**Status:** completed (25 ready_for_review, 0 source_limited)

## Scope
Puducherry (PIPDIC) / Tamil Nadu mixed schemes (25).

## Source capture summary
- Captured HTML/text: 22 (many resolve to same generic PIPDIC portal page; not scheme-specific guideline text)
- PDF not parsed: 1 (mupsese)
- Fetch errors: 2 (cistai-mesifai, mefarsi)

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| cistai-mesifai | 1806 | ready_for_review |
| cls-pucu | 1692 | ready_for_review |
| ers | 1602 | ready_for_review |
| falb | 1666 | ready_for_review |
| fapbov | 1675 | ready_for_review |
| fapea | 1743 | ready_for_review |
| fasucs | 1801 | ready_for_review |
| mefarsi | 1899 | ready_for_review |
| mlsgb | 1681 | ready_for_review |
| mupsese | 1636 | ready_for_review |
| rsai9csu | 1711 | ready_for_review |
| rstdm | 1847 | ready_for_review |
| saemoe-pipdic | 1849 | ready_for_review |
| scmhchcccg | 1567 | ready_for_review |
| scvi-cls | 1661 | ready_for_review |
| sdmcr | 1627 | ready_for_review |
| sfaoeao | 1828 | ready_for_review |
| sfsrtos | 1648 | ready_for_review |
| shnh-pipdic | 1624 | ready_for_review |
| shrp | 1684 | ready_for_review |
| smo | 1622 | ready_for_review |
| sp4wou | 1645 | ready_for_review |
| spmsv | 1669 | ready_for_review |
| spphm | 1541 | ready_for_review |
| ssuie | 1658 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-15`: total 25, inBand 25, under1500 0, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 22 captures resolve to the same generic PIPDIC portal page (not scheme-specific guidelines) — manual scheme-specific source verification needed.
2. 1 PDF not parsed (mupsese) and 2 fetch errors (cistai-mesifai, mefarsi) need accessible extraction.
3. Next pending batch: G-16.
