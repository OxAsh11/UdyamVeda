# G-28 Batch Report

**Date:** 2026-12-17
**Batch:** G-28 (Wave 1, guides) — 25 pages
**Status:** completed (21 ready_for_review, 4 source_limited)

## Scope
Jharkhand / Delhi / Goa mixed schemes (25).

## Source capture summary
- Captured HTML/text: 6 (includes 4 RAMP pages sharing same generic captured page hash)
- PDF not parsed: 11
- Fetch errors: 8

## Word counts (validator, overlay-aware)

| Slug | Words | Status |
|---|---:|---|
| aiis | 1566 | ready_for_review |
| ap | 1710 | ready_for_review |
| bls | 1842 | ready_for_review |
| cls | 1628 | ready_for_review |
| dsy | 1531 | ready_for_review |
| fapsfti | 1462 | source_limited |
| hkpy | 1726 | ready_for_review |
| ips | 1418 | source_limited |
| ipsfsafmit | 1741 | ready_for_review |
| ipsftsame | 1654 | ready_for_review |
| ipsftsaffs | 1559 | ready_for_review |
| ipsftsmppu | 1793 | ready_for_review |
| ipstasfpi | 1767 | ready_for_review |
| mmrsy | 1848 | ready_for_review |
| mmsagy | 1666 | ready_for_review |
| ndfadc | 1323 | source_limited |
| rampasmerdnh | 1751 | ready_for_review |
| ramprtcwci | 1692 | ready_for_review |
| ramprwaf | 1659 | ready_for_review |
| rampwed | 1701 | ready_for_review |
| rgsry | 1721 | ready_for_review |
| rt | 1732 | ready_for_review |
| sei | 1692 | ready_for_review |
| tls-delhi | 1603 | ready_for_review |
| wses | 1267 | source_limited |

## Validators
- `npx tsc --noEmit`: PASS.
- `node scripts/check-guide-content.mjs --batch G-28`: total 25, inBand 21, under1500 4, over2000 0, noContact 0, faqsUnder8 0, noShortAnswer 0. (Under-1500 rows marked `source_limited`; no padding added.)
- `node scripts/check-guide-links.mjs`: baseline 458 problems / 610 orphans (pre-existing, repo-wide).

## Blockers / next
1. 4 under-1500 pages need official source extraction to expand without padding.
2. 11 PDF-not-parsed and 8 fetch-error captures (plus generic RAMP shared capture) need accessible extraction for fact verification.
3. Next pending batch: G-29.
