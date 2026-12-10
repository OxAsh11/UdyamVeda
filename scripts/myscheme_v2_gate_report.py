"""
Completeness + business-relevance gate report over the v2 myScheme export.

Gate (all must hold to be publishable after enrichment):
  brief, benefits, eligibility, documents, >=1 official reference,
  application_process_md, scope determinable (beneficiary_states/state/central).

Batch 1 = Central + Business & Entrepreneurship category + gate pass +
not a duplicate of a reviewed catalog scheme (name-token overlap >= 0.78,
same matcher as src/lib/discovered/catalog.ts). Curated names are read from
Supabase PostgREST with the anon key in .env.local; if unavailable the
report says so and dedupe is skipped (marked unknown).

Outputs:
  docs/seo/batch1-gate-report.md
  data/myscheme-export-v2/batch1-candidates.csv
"""

import csv
import gzip
import json
import os
import re
import sys
import urllib.request
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
V2_PATH = ROOT / "data" / "myscheme-export-v2" / "schemes.jsonl.gz"
REPORT_PATH = ROOT / "docs" / "seo" / "batch1-gate-report.md"
CSV_PATH = ROOT / "data" / "myscheme-export-v2" / "batch1-candidates.csv"

STOP = {"scheme", "schemes", "yojana", "programme", "program", "india", "indian",
        "central", "government", "mission", "abhiyan", "the", "of", "for", "and", "under"}


def name_tokens(text):
    tokens = set()
    for raw in re.findall(r"[a-z0-9]+", (text or "").lower()):
        if raw in STOP or len(raw) <= 2:
            continue
        tokens.add(raw[:-1] if len(raw) > 4 and raw.endswith("s") else raw)
    return tokens


def is_curated_duplicate(row, curated):
    rt = name_tokens(row.get("scheme_name")) | name_tokens(row.get("scheme_short_title"))
    if not rt:
        return False
    for record in curated:
        ot = name_tokens(record.get("name")) | name_tokens((record.get("slug") or "").replace("-", " "))
        if not ot:
            continue
        overlap = len(rt & ot) / min(len(rt), len(ot))
        if overlap >= 0.78:
            return True
    return False


def load_env_local():
    env = {}
    path = ROOT / ".env.local"
    if path.exists():
        for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip()
    return env


def fetch_curated():
    env = load_env_local()
    url = env.get("NEXT_PUBLIC_SUPABASE_URL")
    key = env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not url or not key:
        return None, "env missing"
    try:
        req = urllib.request.Request(
            f"{url}/rest/v1/opportunities?select=slug,name&limit=1000",
            headers={"apikey": key, "Authorization": f"Bearer {key}"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        return data, None
    except Exception as exc:  # network/RLS shape changes must not block the report
        return None, str(exc)


def gate_checks(row):
    states = row.get("beneficiary_states") or []
    return {
        "brief": bool((row.get("brief_description") or "").strip()),
        "benefits": bool((row.get("benefits_md") or "").strip()),
        "eligibility": bool((row.get("eligibility_description_md") or "").strip()),
        "documents": bool((row.get("documents_md") or "").strip()),
        "references": len(row.get("references") or []) >= 1,
        "application_process": bool((row.get("application_process_md") or "").strip()),
        "scope": bool(states) or bool(row.get("state_label")) or row.get("level") == "Central",
    }


def main():
    rows = []
    with gzip.open(V2_PATH, "rt", encoding="utf-8") as f:
        for line in f:
            rows.append(json.loads(line))

    for row in rows:
        row["_gate"] = gate_checks(row)
        row["_score"] = sum(row["_gate"].values())
        row["_gate_pass"] = row["_score"] == len(row["_gate"])
        row["_business"] = "Business & Entrepreneurship" in (row.get("category_labels") or [])
        row["_central"] = row.get("level") == "Central"

    curated, curated_error = fetch_curated()
    if curated is None:
        for row in rows:
            row["_curated_dup"] = None
    else:
        for row in rows:
            row["_curated_dup"] = is_curated_duplicate(row, curated)

    gate_pass = [r for r in rows if r["_gate_pass"]]
    batch1 = [
        r for r in rows
        if r["_gate_pass"] and r["_central"] and r["_business"] and r["_curated_dup"] is False
    ]
    batch1_unknown_dedupe = [
        r for r in rows
        if r["_gate_pass"] and r["_central"] and r["_business"] and r["_curated_dup"] is None
    ]
    by_ministry = Counter((r.get("nodal_ministry_name") or "(none)") for r in batch1)
    fail_counts = Counter()
    for r in rows:
        for name, ok in r["_gate"].items():
            if not ok:
                fail_counts[name] += 1

    batch1_sorted = sorted(
        batch1,
        key=lambda r: (
            r.get("nodal_ministry_name") or "",
            -(len(r.get("references") or [])),
            r.get("scheme_name") or "",
        ),
    )

    with open(CSV_PATH, "w", newline="", encoding="utf-8") as fh:
        writer = csv.writer(fh)
        writer.writerow(["slug", "scheme_name", "ministry", "department", "beneficiary_states",
                         "application_mode", "references", "has_application_url", "score"])
        for r in batch1_sorted:
            writer.writerow([
                r.get("slug"), r.get("scheme_name"), r.get("nodal_ministry_name"),
                r.get("nodal_department_name"), ";".join(r.get("beneficiary_states") or []),
                r.get("application_mode"), len(r.get("references") or []),
                bool(r.get("application_url")), r["_score"],
            ])

    lines = [
        "# Batch 1 gate report — myScheme v2 enrichment",
        "",
        f"Generated by `scripts/myscheme_v2_gate_report.py` over `data/myscheme-export-v2` (4,772 schemes).",
        "",
        "## Funnel",
        "",
        f"- Total schemes: **{len(rows)}**",
        f"- Gate pass (all 7 checks): **{len(gate_pass)}**",
        f"- Central: {sum(1 for r in rows if r['_central'])} · Business & Entrepreneurship: {sum(1 for r in rows if r['_business'])}",
    ]
    if curated is not None:
        lines.append(f"- Reviewed catalog rows fetched for dedupe: **{len(curated)}**")
        lines.append(f"- **Batch 1 (Central + Business + gate + not curated-duplicate): {len(batch1)}**")
    else:
        lines.append(f"- Curated dedupe: **unavailable ({curated_error})** — Batch 1 count below is pre-dedupe")
        lines.append(f"- **Batch 1 pre-dedupe (Central + Business + gate): {len(batch1_unknown_dedupe)}**")
    lines += [
        "",
        "## Gate failures (schemes missing each field)",
        "",
    ]
    for name, count in fail_counts.most_common():
        lines.append(f"- {name}: {count}")
    lines += [
        "",
        "## Batch 1 by ministry",
        "",
        "| Ministry | Schemes |",
        "|---|---|",
    ]
    for ministry, count in by_ministry.most_common():
        lines.append(f"| {ministry} | {count} |")
    lines += [
        "",
        "Full candidate list: `data/myscheme-export-v2/batch1-candidates.csv`",
        f"(sorted by ministry, then reference count). First 30:",
        "",
        "| Scheme | Ministry | Mode | Refs | App URL |",
        "|---|---|---|---|---|",
    ]
    source_rows = batch1 if curated is not None else batch1_unknown_dedupe
    source_sorted = sorted(
        source_rows,
        key=lambda r: (r.get("nodal_ministry_name") or "", -(len(r.get("references") or [])), r.get("scheme_name") or ""),
    )
    for r in source_sorted[:30]:
        name = (r.get("scheme_name") or r.get("slug") or "").replace("|", "/")
        lines.append(
            f"| {name} | {r.get('nodal_ministry_name') or ''} | {r.get('application_mode') or ''} | "
            f"{len(r.get('references') or [])} | {'yes' if r.get('application_url') else ''} |"
        )
    lines += [
        "",
        "## Next step",
        "",
        "Pilot deep guides are written for a small, ministry-complete subset of Batch 1",
        "(see `src/lib/enriched/pilot-guides.ts`); the remainder stays `noindex, follow` at",
        "`/schemes/discovered/*` until its own-words guide passes the same template and spot-check.",
        "",
    ]
    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"total={len(rows)} gate_pass={len(gate_pass)} batch1={len(batch1)} batch1_pre_dedupe={len(batch1_unknown_dedupe)} curated={len(curated) if curated else 'unavailable'}")
    print("by_ministry:", dict(by_ministry.most_common()))
    print("wrote", REPORT_PATH, "and", CSV_PATH)


if __name__ == "__main__":
    main()
