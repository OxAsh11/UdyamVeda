# G-05 Batch Report

**Date:** 2026-12-17
**Batch:** G-05 (Wave 1, guides) — 25 pages
**Status:** completed (22 ready_for_review, 3 source_limited)

## Scope
Ministry of Textiles (1), Ministry of Tourism (2), Ministry of Tribal Affairs (1), MYAS (1), Gujarat Agriculture/Fisheries (20).

## What was done
- Marked 25 G-05 rows in progress then finalized in tracker.
- Captured source evidence for all 25 under `docs/content/batches/G-05/sources/` (URL + SHA-256 + snapshot/notes; manifest.json).
- Used **Firecrawl** to parse 3 official PDFs that simple fetch could not parse (`vtcta`, `iibbe`, `shrdspowsrs`) and updated snapshots/hashes.
- Drafted overlay `src/lib/enriched/content/batch-g-05.json` and wired in `src/lib/enriched/content/overlays.ts`.
- Manually enriched `iibbe` overlay with sourced facts from the captured Ministry of Tourism guideline PDF (dates, issuing office, regional director routing, contact). Still under 1500 by validator (marked source_limited).
- Trimmed overlays to validator word band where possible.

## Source capture summary
- Captured HTML/text: 20 (Gujarat portals)
- Firecrawl PDF parsed: 3 (vtcta, iibbe, shrdspowsrs)
- PDF not parsed (firecrawl failed/tiny): 2 (sdatocitt tunnel error, mdas tiny extract)

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| sdatocitt | 1935 | ready_for_review |
| iibbe | 1245 | source_limited (firecrawl PDF captured; base+overlay still under 1500 without padding) |
| mdas | 1920 | ready_for_review |
| vtcta | 1706 | ready_for_review |
| shrdspowsrs | 1883 | ready_for_review |
| apfpf | 1312 | source_limited |
| ascfbnguj | 1680 | ready_for_review |
| ascfpbguj | 1647 | ready_for_review |
| ascfsrguj | 1627 | ready_for_review |
| ascffsguj | 1749 | ready_for_review |
| ascfpssguj | 1749 | ready_for_review |
| ascfseguj | 1762 | ready_for_review |
| gaisguj2 | 1641 | ready_for_review |
| ihdptaf | 1819 | ready_for_review |
| nmoechchg | 1762 | ready_for_review |
| nmoen | 1355 | source_limited |
| pmmsybofrguj | 1705 | ready_for_review |
| pmmsycngpguj | 1835 | ready_for_review |
| pmmsyebymguj | 1875 | ready_for_review |
| pmmsyelrasguj | 1779 | ready_for_review |
| pmmsyemrguj | 1816 | ready_for_review |
| pmmsyenfwhguj | 1786 | ready_for_review |
| pmmsyesrguj | 1818 | ready_for_review |
| pmmsyifaguj | 1711 | ready_for_review |
| pmmsyicrguj | 1832 | ready_for_review |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-05`: total 25, inBand 22, under1500 3, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 3 under-1500 pages (`iibbe`, `apfpf`, `nmoen`) need deeper source-backed expansion.
2. `sdatocitt` Firecrawl tunnel error; `mdas` Firecrawl extract too small — need better PDF/source extraction.
3. Next pending batch: G-06.
