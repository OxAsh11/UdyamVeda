"""Build the 822-guide promotion tracker (docs/seo/promotion-tracker.csv).

One row per enriched guide (pilot + Batch 1 + Gujarat + all-state),
with the primary-source starting point taken from the guide's own
references. Stages advance as promotion progresses:
pending -> source-resolved -> captured -> drafted -> self-checked ->
spot-checked -> promoted -> verified-live.
Re-runnable before promotion starts; after that, update the CSV in place
(each batch commit records stage advances).
"""

import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "seo" / "promotion-tracker.csv"

GUIDE_FILES = [
    ROOT / "src" / "lib" / "enriched" / "batch1-guides.json",
    ROOT / "src" / "lib" / "enriched" / "gujarat-guides.json",
    ROOT / "src" / "lib" / "enriched" / "state-guides.json",
]
PILOT_SLUGS = ["pliwg", "idex", "leaaps", "aa", "ttdf", "aogeusy"]


def primary_reference(guide):
    refs = guide.get("references") or []
    for ref in refs:
        if (ref.get("url") or "").lower().endswith(".pdf"):
            return ref.get("url"), "pdf"
    for ref in refs:
        if ref.get("url"):
            return ref["url"], "webpage"
    return "", "none"


def main():
    guides = []
    seen = set()
    for path in GUIDE_FILES:
        for guide in json.loads(path.read_text(encoding="utf-8")):
            if guide["myschemeSlug"] in seen:
                continue
            seen.add(guide["myschemeSlug"])
            guides.append(guide)
    pilot_rows = {
        "pliwg": ("Production Linked Incentive (PLI) Scheme for White Goods (Air Conditioners and LED Lights)", "Ministry of Commerce and Industry", "Ministry of Commerce and Industry", "India", "https://pliwg.dpiit.gov.in/docs/Guidelines%20for%20the%20PLI%20Scheme04062021.pdf", "pdf", "/schemes/india/ministry-of-commerce-and-industry/production-linked-incentive-white-goods-air-conditioners-led-lights"),
        "idex": ("Innovations for Defence Excellence", "Ministry of Defence", "Ministry of Defence", "India", "https://idex.gov.in", "webpage", "/schemes/india/ministry-of-defence/innovations-for-defence-excellence"),
        "leaaps": ("Logistics Excellence, Advancement, and Performance Shield", "Ministry of Commerce and Industry", "Ministry of Commerce and Industry", "India", "https://awards.gov.in/Home/AwardLibrary", "webpage", "/schemes/india/ministry-of-commerce-and-industry/logistics-excellence-advancement-and-performance-shield"),
        "aa": ("Advance Authorisation (AA)", "Ministry of Commerce and Industry", "Ministry of Commerce and Industry", "India", "https://www.dgft.gov.in/CP/?opt=adnavce-authorisation", "webpage", "/schemes/india/ministry-of-commerce-and-industry/advance-authorisation-dgft"),
        "ttdf": ("Telecom Technology Development Fund", "Ministry of Communications", "Ministry of Communications", "India", "https://usof.gov.in/web_assets/img/ttdf_guidelines.pdf", "pdf", "/schemes/india/ministry-of-communications/telecom-technology-development-fund"),
        "aogeusy": ("Ayush Oushadhi Gunvatta Evam Uttpadan Samvardhan Yojana", "Ministry of Ayush", "Ministry of Ayush", "India", "https://ayush.gov.in/resources/pdf/schemes/aoushdhi.pdf", "pdf", "/schemes/india/ministry-of-ayush/ayush-oushadhi-gunvatta-evam-utpadan-samvardhan-yojana"),
    }
    for slug in PILOT_SLUGS:
        if slug not in seen:
            name, ministry, authority, scope, url, kind, path = pilot_rows[slug]
            guides.append({
                "myschemeSlug": slug, "name": name, "ministry": ministry,
                "authorityLabel": authority, "scopeLabel": scope,
                "scopeSlug": path.split("/")[2], "authoritySlug": path.split("/")[3],
                "pathSlug": path.split("/")[4],
                "references": [{"title": "primary", "url": url}],
            })

    lines = ["myscheme_slug,canonical_path,ministry,authority,scope,primary_reference_url,reference_kind,stage,promoted_record_slug,spot_check_result,notes"]
    for guide in sorted(guides, key=lambda g: (g["ministry"], g.get("authorityLabel", ""), g["name"])):
        url, kind = primary_reference(guide)
        path = f"/schemes/{guide['scopeSlug']}/{guide['authoritySlug']}/{guide['pathSlug']}"
        row = [guide["myschemeSlug"], path, guide["ministry"], guide.get("authorityLabel", ""),
               guide.get("scopeLabel", ""), url, kind, "pending", "", "", ""]
        cells = []
        for cell in row:
            cell = str(cell).replace('"', '""')
            cells.append(f'"{cell}"' if ("," in cell or '"' in cell) else cell)
        lines.append(",".join(cells))
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    from collections import Counter
    kinds = Counter(primary_reference(g)[1] for g in guides)
    print(f"wrote {len(guides)} rows -> {OUT}")
    print("reference kinds:", dict(kinds))


if __name__ == "__main__":
    main()
