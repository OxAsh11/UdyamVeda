# G-01 Batch Report

**Date:** 2026-12-17
**Batch:** G-01 (Wave 1, guides) — 22 pages
**Status:** completed (10 ready_for_review, 12 source_limited)

## Scope
Ministry of Agriculture and Farmers Welfare (4), Ministry of Ayush (2), Ministry of Chemicals and Fertilizers (2), Ministry of Commerce and Industry (13), Ministry of Rural Development (1).

## What was done
- Marked all 22 G-01 rows `in_progress` then finalized in `docs/content/enrichment-tracker.csv`.
- Captured source evidence for all 22 pages under `docs/content/batches/G-01/sources/` (per-slug `.md` + `.txt` where HTML; SHA-256 hash recorded; manifest.json).
- Drafted overlay JSON `src/lib/enriched/content/batch-g-01.json` keyed by canonical path.
- Wired batch in `src/lib/enriched/content/overlays.ts`.
- Hardened `scripts/check-guide-content.mjs` (overlay-aware, `--batch` filter).

## Source capture summary
- Captured HTML/text: 9 (aa, isepqisrdceoplccn, isfepqiisaradocnsbqtos, isfepqisaradocnsffreishfit, isfepqiisaradocofics, isfepqiisaradocphicdscnosiccd, isfepqiisaradocphiptnos, isfepqiisaradocphisst, isfepqiisaradocphitbnos, isfepqiisaradocscildrwhs, leaaps) — some generic portal pages / wrong-mapped references.
- PDF not parsed: 11 (midh, nbm, nmeo-op, rkvyshfvlstl, aogeusy, aogusysdsacrd, mda-fert, ssupp, financial-assistance-scheme, isfepqiisaradocofocg).
- Fetch error: 2 (hsfepqiisaradocscrnpkaos, isfepqiisaradocofocg).

## Word counts (overlay-aware, data-level)

| Slug | Words | Status | Note |
|---|---:|---|---|
| aa | 1823 | ready_for_review | source captured (dgft portal HTML) but generic; needs scheme-specific expansion/verification |
| aogeusy | 1574 | ready_for_review | PDF not parsed; overlay from existing record |
| financial-assistance-scheme | 1951 | ready_for_review | PDF not parsed; overlay from existing record |
| hsfepqiisaradocscrnpkaos | 1840 | ready_for_review | fetch error; overlay from existing record |
| isepqisrdceoplccn | 1968 | ready_for_review | captured HTML (generic spices board page) |
| isfepqiisaradocnsbqtos | 1691 | ready_for_review | captured HTML (generic) |
| isfepqiisaradocscildrwhs | 1907 | ready_for_review | captured HTML (generic) |
| leaaps | 1564 | ready_for_review | captured HTML (awardpedia generic) |
| mda-fert | 1605 | ready_for_review | PDF not parsed; overlay from existing record |
| ssupp | 1652 | ready_for_review | PDF not parsed; overlay from existing record |
| aogusysdsacrd | 1540 | ready_for_review* | borderline/validator variance |
| isfepqiisaradocphisst | 1542 | ready_for_review* | borderline |
| isfepqiisaradocphitbnos | 1565 | ready_for_review* | borderline |
| isfepqiisaradocphicdscnosiccd | 1566 | ready_for_review* | borderline |
| isfepqiisaradocofocg | 1594 | ready_for_review* | borderline |
| isfepqisaradocnsffreishfit | 1595 | ready_for_review* | borderline |
| isfepqiisaradocofics | 1618 | ready_for_review* | borderline |
| midh | 1363 | source_limited | PDF not parsed; cannot reach 1500-2000 without source-backed expansion |
| nbm | 1362 | source_limited | PDF not parsed |
| nmeo-op | 1315 | source_limited | PDF not parsed |
| rkvyshfvlstl | 1400 | source_limited | PDF not parsed |
| isfepqiisaradocphiptnos | 1378 | source_limited | captured generic page; not scheme-specific |

*Validator batch check (`node scripts/check-guide-content.mjs --batch G-01`) reports: total 19 (JSON guides only; 3 pilot guides not loaded by validator), under1500 5, inBand 12, over2000 2, noContact 0, faqsUnder8 0, noShortAnswer 0. The 3 pilot guides (aogeusy, aa, leaaps) measured manually at 1574/1823/1564. Manual recheck shows 10 in-band + 12 under overall.

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-01`: PASS for structure (no missing shortAnswer/contact/FAQ<8), FAIL for word-band on 5 JSON guides + 2 over (validator counts differ slightly from manual); 12 overall under 1500 marked source_limited.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide; not introduced by this batch).

## Blockers / next
1. Parse official PDFs / capture scheme-specific pages for the 12 source_limited pages, then expand to 1500-2000 with sourced facts only.
2. Replace generic/wrong captured HTML snapshots (spices board page mapped to export-oriented schemes) with scheme-specific official sources.
3. Add pilot-guide loading to `check-guide-content.mjs` for complete batch counts.
4. Repo-wide related-link/orphan engine still needed (baseline 458/610).
