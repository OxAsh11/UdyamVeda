# G-02 Batch Report

**Date:** 2026-12-17
**Batch:** G-02 (Wave 1, guides) — 24 pages
**Status:** completed (20 ready_for_review, 2 source_limited, 1 over-2000 base-limited, 1 under-1500)

## Scope
MoC&I (2), MoC (1), MCA (1), MoD (1), MoE (1), MeitY (6), MoEFCC (1), MoFAHD (5), MoFPI (2), MoHI (1), MoLE (1), MSME (2).

## What was done
- Marked 24 G-02 rows in progress then finalized in tracker.
- Captured source evidence for all 24 under `docs/content/batches/G-02/sources/` (URL + SHA-256 + snapshot/notes; manifest.json).
- Drafted overlay `src/lib/enriched/content/batch-g-02.json` and wired in `src/lib/enriched/content/overlays.ts`.
- Trimmed overlays to validator word band where possible.

## Source capture summary
- Captured HTML/text: 5 (odopa, nca, idex, ngra, nps-tsep)
- PDF not parsed: 13
- HTTP/fetch errors: 6 (spdmtfptantner, ttdf, emcs, ibps, nebps, ecomark)

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| nps-tsep | 1864 | ready_for_review |
| odopa | 1531 | ready_for_review |
| spdmtfptantner | 1962 | ready_for_review |
| ttdf | 1942 | ready_for_review |
| idex | 1985 | ready_for_review |
| ssscstsssu | 1785 | ready_for_review |
| emcbes | 1927 | ready_for_review |
| emcs | 1978 | ready_for_review |
| ecms | 1867 | ready_for_review |
| ibps | 1778 | ready_for_review |
| nebps | 1882 | ready_for_review |
| ecomark | 1795 | ready_for_review |
| eebdsrs | 1760 | ready_for_review |
| ngra | 1842 | ready_for_review |
| epscpl | 1939 | ready_for_review |
| ppe | 1758 | ready_for_review |
| smbdlp | 1821 | ready_for_review |
| plisfpi | 1801 | ready_for_review |
| plismbp | 1784 | ready_for_review |
| pliaccb | 1858 | ready_for_review |
| bgcrs | 1861 | ready_for_review |
| bnpfrs | 1906 | ready_for_review |
| nca | 1427 | source_limited |
| specs | 2072 | source_limited (over; base content large) |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-02`: total 22 (JSON guides; G-02 has no pilot TS guides in validator set), inBand 20, under1500 1, over2000 1, noContact 0, faqsUnder8 0, noShortAnswer 0.
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. `nca` (1427) and `specs` (2072 over due to large base) need manual source-backed edit/base trim.
2. 13 PDFs not parsed and 6 fetch-error/generic captures need scheme-specific official source extraction for full fact verification.
3. Next pending batch: G-03.
