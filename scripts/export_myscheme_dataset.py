"""
Export data/myscheme.db (myScheme scrape from scripts/fetch_myscheme.py)
into a versioned, git-friendly dataset under data/myscheme-export/:

  schemes.jsonl.gz   one curated scheme per line (raw API blobs excluded:
                     raw_detail/raw_faqs/raw_documents duplicate the *_md
                     fields and would triple the size for no new signal)
  faqs.jsonl.gz      scheme_id, question, answer_md
  manifest.json      counts, source, fetch date, schema, table sizes

Usage:  python scripts/export_myscheme_dataset.py
Re-runnable: overwrites the export from the current DB contents.
"""

import gzip
import hashlib
import json
import sqlite3
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "myscheme.db"
OUT_DIR = ROOT / "data" / "myscheme-export"

SCHEME_COLUMNS = [
    "id", "slug", "status", "scheme_name", "scheme_short_title", "level",
    "scheme_for", "nodal_ministry_name", "nodal_department_name",
    "scheme_category", "scheme_sub_category", "scheme_open_date",
    "scheme_close_date", "target_beneficiaries", "tags", "benefit_types",
    "brief_description", "detailed_description_md", "benefits_md",
    "exclusions_md", "eligibility_description_md", "documents_md", "fetched_at",
]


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

    cols = ", ".join(SCHEME_COLUMNS)
    schemes = [dict(r) for r in con.execute(f"SELECT {cols} FROM schemes ORDER BY slug")]
    fetch_dates = sorted({r["fetched_at"] for r in schemes if r["fetched_at"]})
    schemes_hash = write_jsonl_gz(OUT_DIR / "schemes.jsonl.gz", schemes)

    faqs = [dict(r) for r in con.execute("SELECT scheme_id, question, answer_md FROM scheme_faqs ORDER BY scheme_id, question")]
    faqs_hash = write_jsonl_gz(OUT_DIR / "faqs.jsonl.gz", faqs)

    manifest = {
        "source": "myScheme public API via scripts/fetch_myscheme.py (api.myscheme.gov.in search/v6 + detail endpoints)",
        "fetched_at_range": [fetch_dates[0] if fetch_dates else None, fetch_dates[-1] if fetch_dates else None],
        "counts": {"schemes": len(schemes), "faqs": len(faqs)},
        "levels": {},
        "files": {
            "schemes.jsonl.gz": {"sha256_of_uncompressed": schemes_hash, "bytes": (OUT_DIR / "schemes.jsonl.gz").stat().st_size},
            "faqs.jsonl.gz": {"sha256_of_uncompressed": faqs_hash, "bytes": (OUT_DIR / "faqs.jsonl.gz").stat().st_size},
        },
        "excluded_from_export": ["raw_detail", "raw_documents", "raw_faqs", "raw_application_channels (kept only in the local sqlite; curated *_md fields carry the same content)"],
        "scheme_columns": SCHEME_COLUMNS,
        "export_script": "scripts/export_myscheme_dataset.py",
        "note": "Staging mirror for catalog expansion; not user-facing until verified and published into Table 3 (opportunities).",
    }
    for r in schemes:
        level = r["level"] or "(none)"
        manifest["levels"][level] = manifest["levels"].get(level, 0) + 1
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(manifest["counts"]), manifest["levels"])
    print("sizes:", {k: v["bytes"] for k, v in manifest["files"].items()})


if __name__ == "__main__":
    main()
