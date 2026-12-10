"""
Generate deep-template guides for every remaining in-scope state scheme.

Scope: v2 rows with level != Central, confirmed-scope classification
(business + entrepreneur individuals), 7-check gate pass, not a curated
duplicate, not already guided (Batch 1 pilots/generated in
batch1-guides.json, Gujarat in gujarat-guides.json). Each scheme gets
exactly one guide under its primary beneficiary state.

Output: src/lib/enriched/state-guides.json
Re-runnable: python scripts/generate_all_state_guides.py
"""

import gzip
import importlib.util
import json
import sqlite3
import sys
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from generate_state_guides import build_guide  # noqa: E402
from generate_batch1_guides import clean_md, clip, slugify, truncate_slug  # noqa: E402

spec = importlib.util.spec_from_file_location("gate", ROOT / "scripts" / "myscheme_v2_gate_report.py")
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)

V2_PATH = ROOT / "data" / "myscheme-export-v2" / "schemes.jsonl.gz"
DB_PATH = ROOT / "data" / "myscheme.db"
OUT_PATH = ROOT / "src" / "lib" / "enriched" / "state-guides.json"
ALREADY_GUIDED_FILES = [
    ROOT / "src" / "lib" / "enriched" / "batch1-guides.json",
    ROOT / "src" / "lib" / "enriched" / "gujarat-guides.json",
]
PILOT_SLUGS = {"pliwg", "idex", "leaaps", "aa", "ttdf", "aogeusy"}


def primary_state(row):
    states = [s for s in (row.get("beneficiary_states") or []) if s and s != "All"]
    if states:
        return states[0].replace("_", " ").strip()
    if row.get("state_label"):
        return row["state_label"].replace("_", " ").strip()
    return None


def main():
    already = set(PILOT_SLUGS)
    for path in ALREADY_GUIDED_FILES:
        if path.exists():
            for guide in json.loads(path.read_text(encoding="utf-8")):
                already.add(guide["myschemeSlug"])

    rows = []
    with gzip.open(V2_PATH, "rt", encoding="utf-8") as f:
        for line in f:
            rows.append(json.loads(line))

    curated, curated_error = gate.fetch_curated()
    if curated is None:
        raise SystemExit(f"curated dedupe unavailable: {curated_error}")

    selected = []
    for row in rows:
        if row.get("level") == "Central" or row["slug"] in already:
            continue
        state = primary_state(row)
        if not state or state == "Gujarat":
            continue
        if gate.classify_scope(row) in ("out", "unknown"):
            continue
        if not all(gate.gate_checks(row).values()):
            continue
        if gate.is_curated_duplicate(row, curated):
            continue
        selected.append((state, row))
    selected.sort(key=lambda sr: (sr[0], sr[1].get("nodal_department_name") or "", sr[1].get("scheme_name") or ""))
    print("selected:", len(selected), "by state:", dict(Counter(s for s, _ in selected).most_common()))

    con = sqlite3.connect(DB_PATH) if DB_PATH.exists() else None
    guides = []
    used_paths = set()
    for state, row in selected:
        scope_slug = slugify(state)
        dept = clean_md(row.get("nodal_department_name"))
        ministry = clean_md(row.get("nodal_ministry_name"))
        authority_label = dept or ministry or f"Government of {state}"
        authority_slug = slugify(authority_label) or f"{scope_slug}-government"
        path_slug = truncate_slug(slugify(clean_md(row.get("scheme_name")))) or row["slug"]
        base = f"/schemes/{scope_slug}/{authority_slug}/{path_slug}"
        n = 2
        while base in used_paths:
            path_slug = f"{truncate_slug(slugify(clean_md(row.get('scheme_name'))), 80)}-{n}"
            base = f"/schemes/{scope_slug}/{authority_slug}/{path_slug}"
            n += 1
        used_paths.add(base)

        faqs = []
        if con:
            for q, a in con.execute(
                "SELECT question, answer_md FROM scheme_faqs WHERE scheme_id=? ORDER BY question", (row["id"],)
            ).fetchall():
                answer = clean_md(a or "")
                if 30 <= len(answer) <= 700:
                    faqs.append({"question": q.strip(), "answer": clip(answer, 420)})
                if len(faqs) >= 5:
                    break
        guides.append(build_guide(row, state, scope_slug, authority_slug, authority_label, path_slug, faqs))

    for guide in guides:
        same_cat = [
            g for g in guides
            if g["categoryKey"] == guide["categoryKey"] and g["myschemeSlug"] != guide["myschemeSlug"]
        ][:3]
        guide["relatedPaths"] = [
            {"label": o["shortName"], "path": f"/schemes/{o['scopeSlug']}/{o['authoritySlug']}/{o['pathSlug']}"}
            for o in same_cat
        ]
        same_auth = [
            g for g in guides
            if g["scopeSlug"] == guide["scopeSlug"] and g["authoritySlug"] == guide["authoritySlug"]
            and g["myschemeSlug"] != guide["myschemeSlug"]
        ][:1]
        if same_auth:
            o = same_auth[0]
            guide["compareWith"] = [{
                "title": o["shortName"],
                "path": f"/schemes/{o['scopeSlug']}/{o['authoritySlug']}/{o['pathSlug']}",
                "points": [
                    f"Administered by the same authority ({guide['authorityLabel']}).",
                    "Compare benefit, eligibility and the current application window in both official guidelines before choosing — amounts and conditions differ by scheme.",
                ],
            }]

    OUT_PATH.write_text(json.dumps(guides, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(guides)} -> {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
