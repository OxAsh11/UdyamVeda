"""
Generate deep-template guides for one state's in-scope schemes (Batch 2).

Usage: python scripts/generate_state_guides.py --state Gujarat
Reads the v2 export + myscheme.db FAQs, applies the confirmed scope
definition (scripts/myscheme_v2_gate_report.py classify_scope) and the
7-check completeness gate, drops curated duplicates, and writes
src/lib/enriched/<state-slug>-guides.json in the EnrichedGuide shape.
All content is extracted from each scheme's own v2 fields; nothing is
invented. Re-runnable.
"""

import argparse
import gzip
import importlib.util
import json
import re
import sqlite3
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from generate_batch1_guides import (  # noqa: E402
    category_key, clean_md, clip, extract_amount, slugify, split_items,
    split_paragraphs, split_steps, truncate_slug,
)

spec = importlib.util.spec_from_file_location("gate", ROOT / "scripts" / "myscheme_v2_gate_report.py")
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)

V2_PATH = ROOT / "data" / "myscheme-export-v2" / "schemes.jsonl.gz"
DB_PATH = ROOT / "data" / "myscheme.db"


def build_guide(row, state_label, scope_slug, authority_slug, authority_label, path_slug, faqs):
    name = clean_md(row.get("scheme_name")) or row["slug"]
    cat_key, cat_label = category_key(row)
    benefits = split_items(row.get("benefits_md"), cap=6, char_cap=240)
    eligibility = split_items(row.get("eligibility_description_md"), cap=8, char_cap=280)
    exclusions = split_items(row.get("exclusions_md"), cap=4, char_cap=240)
    documents = split_items(row.get("documents_md"), cap=10, char_cap=160)
    detailed = split_paragraphs(row.get("detailed_description_md"), cap=2, char_cap=650)
    brief = clip(clean_md(row.get("brief_description")), 340)
    summary = brief or (clip(detailed[0], 340) if detailed else f"{name} under the Government of {state_label}.")
    steps = split_steps(row.get("application_process_md"))
    benefit_table = [
        {"benefit": item[:160], **({"amount": amt} if (amt := extract_amount(item)) else {})}
        for item in benefits
    ]
    documents_table = []
    for doc in documents:
        entry = {"document": doc}
        low = doc.lower()
        if "pan" in low:
            entry["tip"] = "Details must match registration documents exactly."
        elif "certificate" in low or "registration" in low:
            entry["tip"] = "Keep an attested copy; verify the issuing authority on the official portal."
        elif "bank" in low or "statement" in low:
            entry["tip"] = "Use the format the application module specifies."
        documents_table.append(entry)

    fee_corpus = " ".join([
        row.get("benefits_md") or "", row.get("eligibility_description_md") or "",
        row.get("application_process_md") or "",
    ])
    fee_sentences = []
    for sentence in re.split(r"(?<=[.!?])\s+", clean_md(fee_corpus)):
        if re.search(r"fee|charge|premium|deposit|processing time|selection|committee|disburs|validity|timeline|days|months", sentence, re.I):
            if 30 <= len(sentence) <= 300:
                fee_sentences.append(sentence)
        if len(fee_sentences) >= 4:
            break

    windows = []
    if row.get("scheme_open_date"):
        windows.append(f"Source listing: scheme opened {row['scheme_open_date']}.")
    if row.get("scheme_close_date"):
        windows.append(f"Source listing: applications close {row['scheme_close_date']} — confirm the current window on the official portal.")
    if not windows:
        windows.append("No application window or deadline is stated in the source listing — confirm the current window on the official portal.")

    worked = [
        f"Illustrative journey: an eligible applicant in {state_label} prepares the documents listed below, applies ({row.get('application_mode') or 'as notified'}), and tracks the outcome through the official source. Confirm amounts, eligibility and the current window in the official guidelines before applying."
    ]
    pct_match = re.search(r"(\d+(?:\.\d+)?)\s*%", " ".join(benefits))
    if pct_match:
        pct = float(pct_match.group(1))
        worked.append(
            f"Money arithmetic at the stated rate: {pct:g}% of an illustrative ₹1,00,00,000 base is ₹{pct * 100000:,.0f} — before any caps, thresholds or conditions in the guidelines, which govern the actual entitlement."
        )

    try:
        parsed = json.loads(row.get("target_beneficiaries") or "[]")
        targets = [x.get("label") for x in parsed if isinstance(x, dict) and x.get("label")]
    except Exception:
        targets = []

    ministry_label = f"Government of {state_label}"
    return {
        "myschemeSlug": row["slug"],
        "name": name,
        "shortName": clean_md(row.get("scheme_short_title"))[:60] if row.get("scheme_short_title") and len(clean_md(row.get("scheme_short_title"))) >= 3 else name[:70],
        "ministry": ministry_label,
        **({"department": clean_md(row.get("nodal_department_name"))} if row.get("nodal_department_name") else {}),
        "scopeSlug": scope_slug,
        "scopeLabel": state_label,
        "authoritySlug": authority_slug,
        "authorityLabel": authority_label,
        "pathSlug": path_slug,
        "categoryKey": cat_key,
        "categoryLabel": cat_label,
        "summary": summary,
        "whatItIs": detailed or [summary],
        "whoShouldConsider": eligibility[:3] or [summary],
        "benefits": benefits or [summary],
        "eligibility": eligibility or ["See the official guidelines for eligibility criteria."],
        "cautions": exclusions,
        "documents": documents,
        "steps": steps or [{"title": "Apply through the official source", "description": "Follow the application process on the official portal linked in the evidence panel."}],
        "applicationMode": row.get("application_mode") or "See official source",
        "faqs": faqs,
        "references": [
            {"title": (ref.get("title") or "Official source").strip(), "url": ref["url"]}
            for ref in (row.get("references") or [])[:6] if ref.get("url")
        ] or [{"title": "myScheme listing", "url": f"https://www.myscheme.gov.in/schemes/{row['slug']}"}],
        "relatedPaths": [],
        "keyFacts": [
            x for x in [
                {"label": "Benefit", "value": (benefit_table[0].get("amount") if benefit_table else None) or (benefits[0][:70] if benefits else None)},
                {"label": "Who", "value": ", ".join(targets[:3]) or None},
                {"label": "Mode", "value": row.get("application_mode")},
                {"label": "Opened", "value": row.get("scheme_open_date")},
            ] if x["value"]
        ],
        "fitChecks": eligibility[:3],
        "notFitChecks": exclusions[:3] or ["Applicants outside the stated eligibility criteria should not apply — confirm on the official portal."],
        "benefitTable": benefit_table,
        "feesTimeline": fee_sentences,
        "documentsTable": documents_table,
        "windows": windows,
        "afterApply": (
            [f"Keep the acknowledgement from the final step ({steps[-1]['title']}) safe and track the application on the official portal."] if steps else []
        ) + ["Follow the post-application compliance/reporting terms in the official guidelines."],
        "workedExample": worked,
        "compareWith": [],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--state", required=True, help="State label as in beneficiary_states, e.g. Gujarat")
    args = parser.parse_args()
    state = args.state
    scope_slug = slugify(state)
    out_path = ROOT / "src" / "lib" / "enriched" / f"{scope_slug}-guides.json"

    rows = []
    with gzip.open(V2_PATH, "rt", encoding="utf-8") as f:
        for line in f:
            rows.append(json.loads(line))

    curated, curated_error = gate.fetch_curated()
    if curated is None:
        raise SystemExit(f"curated dedupe unavailable: {curated_error}")

    selected = []
    for row in rows:
        if row.get("level") == "Central":
            continue
        states = row.get("beneficiary_states") or []
        if state not in states and row.get("state_label") != state:
            continue
        if gate.classify_scope(row) in ("out", "unknown"):
            continue
        if not all(gate.gate_checks(row).values()):
            continue
        if gate.is_curated_duplicate(row, curated):
            continue
        selected.append(row)
    selected.sort(key=lambda r: (r.get("nodal_department_name") or "", r.get("scheme_name") or ""))
    print(f"{state}: {len(selected)} guides")

    con = sqlite3.connect(DB_PATH) if DB_PATH.exists() else None
    guides = []
    used_paths = set()
    for row in selected:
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
            if g["authoritySlug"] == guide["authoritySlug"] and g["myschemeSlug"] != guide["myschemeSlug"]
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

    out_path.write_text(json.dumps(guides, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(guides)} -> {out_path} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
