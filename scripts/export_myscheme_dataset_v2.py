"""
Export v2 of data/myscheme.db into data/myscheme-export-v2/.

v1 (scripts/export_myscheme_dataset.py) dropped four field groups that the
public site and editorial pipeline need. v2 is a superset of v1 and adds,
per scheme:

  beneficiary_states       scheme_search.beneficiary_state (was dropped)
  state_label              raw_detail basicDetails.state.label
  references               schemeContent.references[] {title, url}
                           (official-source links; 4,763/4,772 schemes)
  application_mode         applicationProcess[0].mode (Online/Offline/CSC)
  application_process_md   applicationProcess[0].process_md (4,554/4,772)
  application_url          applicationProcess[0].url (832/4,772)
  category_labels          parsed labels from scheme_category JSON
  sub_category_labels      parsed labels from scheme_sub_category JSON
  benefit_type_labels      parsed labels from benefit_types JSON
  tags_list                parsed tags (JSON list when stored as JSON)

FAQs are unchanged from v1 (data/myscheme-export/faqs.jsonl.gz) and are not
re-exported. Re-runnable: python scripts/export_myscheme_dataset_v2.py
"""

import gzip
import hashlib
import json
import sqlite3
import sys
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "myscheme.db"
OUT_DIR = ROOT / "data" / "myscheme-export-v2"

V1_COLUMNS = [
    "id", "slug", "status", "scheme_name", "scheme_short_title", "level",
    "scheme_for", "nodal_ministry_name", "nodal_department_name",
    "scheme_category", "scheme_sub_category", "scheme_open_date",
    "scheme_close_date", "target_beneficiaries", "tags", "benefit_types",
    "brief_description", "detailed_description_md", "benefits_md",
    "exclusions_md", "eligibility_description_md", "documents_md", "fetched_at",
]


def parse_labels(raw):
    """myScheme encodes label lists as JSON: [{value, label}] or plain strings."""
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return [raw] if isinstance(raw, str) and raw.strip() else []
    if isinstance(parsed, str):
        return [parsed] if parsed.strip() else []
    if not isinstance(parsed, list):
        return []
    labels = []
    for item in parsed:
        if isinstance(item, dict) and item.get("label"):
            labels.append(str(item["label"]))
        elif isinstance(item, str) and item.strip():
            labels.append(item)
    return labels


def parse_string_list(raw):
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return [part.strip() for part in str(raw).split(",") if part.strip()]
    if isinstance(parsed, list):
        return [str(item) for item in parsed if str(item).strip()]
    return [str(parsed)] if str(parsed).strip() else []


def en_of(raw_detail):
    if not raw_detail:
        return {}
    try:
        data = (json.loads(raw_detail) or {}).get("data") or {}
    except json.JSONDecodeError:
        return {}
    en = data.get("en") or {}
    return en if isinstance(en, dict) else {}


def v2_fields(row, beneficiary_state_raw):
    en = en_of(row.get("raw_detail"))
    basic = en.get("basicDetails") or {}
    content = en.get("schemeContent") or {}

    state_obj = basic.get("state") if isinstance(basic, dict) else None
    state_label = state_obj.get("label") if isinstance(state_obj, dict) else None

    references = []
    for ref in content.get("references") or []:
        if isinstance(ref, dict) and ref.get("url"):
            references.append({"title": ref.get("title") or "", "url": ref["url"]})

    application = {}
    raw_ap = en.get("applicationProcess")
    if isinstance(raw_ap, list) and raw_ap and isinstance(raw_ap[0], dict):
        application = raw_ap[0]
    elif isinstance(raw_ap, dict):
        application = raw_ap

    return {
        "beneficiary_states": parse_string_list(beneficiary_state_raw),
        "state_label": state_label,
        "references": references,
        "application_mode": application.get("mode"),
        "application_process_md": (application.get("process_md") or "").strip() or None,
        "application_url": application.get("url") or None,
        "category_labels": parse_labels(row.get("scheme_category")),
        "sub_category_labels": parse_labels(row.get("scheme_sub_category")),
        "benefit_type_labels": parse_labels(row.get("benefit_types")),
        "tags_list": parse_string_list(row.get("tags")),
    }


def write_jsonl_gz(path, rows):
    digest = hashlib.sha256()
    with open(path, "wb") as raw:
        with gzip.GzipFile(filename=path.name, mode="wb", compresslevel=6, mtime=0, fileobj=raw) as gz:
            for row in rows:
                line = (json.dumps(row, ensure_ascii=False) + "\n").encode("utf-8")
                digest.update(line)
                gz.write(line)
    return digest.hexdigest()


def main():
    if not DB_PATH.exists():
        raise SystemExit(f"missing {DB_PATH} (run scripts/fetch_myscheme.py first)")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row

    cols = ", ".join(V1_COLUMNS + ["raw_detail"])
    joined = {
        r["id"]: r["beneficiary_state"]
        for r in con.execute("SELECT id, beneficiary_state FROM scheme_search")
    }

    schemes = []
    for r in con.execute(f"SELECT {cols} FROM schemes ORDER BY slug"):
        row = dict(r)
        extra = v2_fields(row, joined.get(row["id"]))
        row.pop("raw_detail", None)
        schemes.append({**row, **extra})

    schemes_hash = write_jsonl_gz(OUT_DIR / "schemes.jsonl.gz", schemes)
    fetch_dates = sorted({r["fetched_at"] for r in schemes if r["fetched_at"]})

    manifest = {
        "version": 2,
        "source": "myScheme public API via scripts/fetch_myscheme.py; v2 adds fields dropped by v1 (see script docstring)",
        "fetched_at_range": [fetch_dates[0] if fetch_dates else None, fetch_dates[-1] if fetch_dates else None],
        "counts": {
            "schemes": len(schemes),
            "with_references": sum(1 for r in schemes if r["references"]),
            "with_application_process_md": sum(1 for r in schemes if r["application_process_md"]),
            "with_application_url": sum(1 for r in schemes if r["application_url"]),
            "with_state_label": sum(1 for r in schemes if r["state_label"]),
            "with_beneficiary_states": sum(1 for r in schemes if r["beneficiary_states"]),
            "business_and_entrepreneurship": sum(
                1 for r in schemes if "Business & Entrepreneurship" in r["category_labels"]
            ),
        },
        "levels": dict(Counter(r["level"] or "(none)" for r in schemes)),
        "application_modes": dict(Counter(r["application_mode"] or "(none)" for r in schemes)),
        "files": {
            "schemes.jsonl.gz": {
                "sha256_of_uncompressed": schemes_hash,
                "bytes": (OUT_DIR / "schemes.jsonl.gz").stat().st_size,
            }
        },
        "faqs": "unchanged from v1: data/myscheme-export/faqs.jsonl.gz",
        "scheme_columns": V1_COLUMNS + [
            "beneficiary_states", "state_label", "references", "application_mode",
            "application_process_md", "application_url", "category_labels",
            "sub_category_labels", "benefit_type_labels", "tags_list",
        ],
        "export_script": "scripts/export_myscheme_dataset_v2.py",
        "note": "Superset of v1 staging mirror. Import: scripts/mvp-myscheme-import-v2.mjs after applying supabase/migrations/*_myscheme_raw_v2.sql. Still unverified third-party data until enriched + reviewed.",
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(json.dumps(manifest["counts"], indent=2))
    print("levels:", manifest["levels"])
    print("modes:", manifest["application_modes"])
    print("bytes:", manifest["files"]["schemes.jsonl.gz"]["bytes"])


if __name__ == "__main__":
    main()
