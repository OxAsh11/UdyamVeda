# R-01 Batch Report

**Date:** 2026-12-19
**Batch:** R-01 (Wave 2, reviewed) — 25 pages
**Status:** completed (0 ready_for_review, 25 source_limited)

## Scope
Central reviewed schemes (APEDA, AIM, BIRAC, BIS, CPCB, Coir Board, CGTMSE/SC guarantee, DAY-NRLM, iDEX/DRDO, DPIIT) — 25 pages.

## Source capture summary
- No official source URL resolved from reviewed catalogue records: 25
- Capture script could not resolve reviewed rows (missing-guide / no URL in local catalogue data). Per-slug source notes created with attempted status.

## Word counts (validator, overlay-only; reviewed rows have no guide base)

| Slug | Words | Status |
|---|---:|---|
| apeda-bharati-export-enablement-acceleration | 614 | source_limited |
| atal-incubation-centres | 571 | source_limited |
| biotechnology-ignition-grant-big | 556 | source_limited |
| birac-ace-fund-biotech-fund-of-funds | 563 | source_limited |
| birac-bionest-incubation-support | 588 | source_limited |
| birac-bipp-biotechnology-industry-partnership-programme | 582 | source_limited |
| birac-eyuva-student-research-innovation | 645 | source_limited |
| birac-leap-fund-biotech-startup-equity | 615 | source_limited |
| birac-pace-academic-research-conversion-to-enterprise | 606 | source_limited |
| birac-sbiri-small-business-innovation-research-initiative | 589 | source_limited |
| birac-seed-fund-biotech-startup-equity | 615 | source_limited |
| birac-sitare-student-innovation | 645 | source_limited |
| bis-crs-electronics-it-registration | 685 | source_limited |
| bis-fmcs-foreign-manufacturer-licence | 644 | source_limited |
| bis-hallmarking-jeweller-registration | 675 | source_limited |
| coir-vikas-yojana | 639 | source_limited |
| cpcb-e-waste-epr-producer-registration | 614 | source_limited |
| cpcb-plastic-packaging-epr-registration | 644 | source_limited |
| credit-enhancement-guarantee-sc | 627 | source_limited |
| credit-guarantee-scheme-cgtmse | 670 | source_limited |
| dpiit-startup-recognition | 588 | source_limited |
| drdo-technology-development-fund-startup-msme | 687 | source_limited |
| idex-aditi-critical-technologies | 593 | source_limited |
| idex-open-challenge-2026 | 554 | source_limited |
| startup-village-entrepreneurship-programme | 580 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch R-01`: total 25, inBand 0, under1500 25, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (All under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Notes / fixes
- Added minimal validator support for overlay-only reviewed rows when `--batch` is used (needed to validate R-01).
- Overlays drafted from minimal reviewed catalogue records only (title/issuer/audience/sector/status). No invented numbers/dates/benefits.

## Blockers / next
1. All 25 pages need official source identification + extraction (no source URLs in local catalogue) before 1500-2000 source-backed expansion.
2. Reviewed catalogue data is minimal; manual source-backed enrichment required.
3. Next pending batch: R-02.
