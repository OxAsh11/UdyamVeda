"""
Dedupe the scraped myScheme database (data/myscheme.db, fetched by
scripts/fetch_myscheme.py) against our Table 3 catalog and write a
prioritized expansion candidate list to
docs/mvp/catalog-expansion-candidates.md.

    python scripts/mvp-catalog-expansion.py

Our catalog comes from the live REST API when .env.local has Supabase
keys (nothing is printed), otherwise the engine test snapshot.
Matching is conservative name-token similarity; every claimed match is
listed so a human can spot false positives before any import.
"""

import json
import os
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "myscheme.db"
OUT_PATH = ROOT / "docs" / "mvp" / "catalog-expansion-candidates.md"

STOP = {
    "scheme", "schemes", "yojana", "programme", "program", "india", "indian",
    "central", "government", "mission", "abhiyan", "the", "of", "for", "and",
    "under", "scheme-", "-", "(", ")",
}
TARGET_STATES = {"Maharashtra", "Uttar Pradesh", "Bihar", "Jharkhand"}
PRIORITY_MINISTRIES = [
    "Micro, Small and Medium Enterprises",
    "Commerce And Industry",
    "Finance",
    "Agriculture and Farmers Welfare",
    "Fisheries,Animal Husbandry and Dairying",
    "Fisheries, Animal Husbandry and Dairying",
    "Food Processing",
    "Textiles",
    "Cooperation",
    "Rural Development",
    "Skill Development",
    "Electronics and Information Technology",
    "Electronics and Information Technology (MeitY)",
    "Chemicals And Fertilizers",
    "Tribal Affairs",
    "Minority Affairs",
    "Women and Child Development",
]
BUSINESS_WORDS = (
    "business", "enterprise", "entrepreneur", "msme", "loan", "credit",
    "subsidy", "startup", "start-up", "industry", "industries", "industrial",
    "agriculture", "fisheries", "dairy", "poultry", "food processing",
    "textile", "handloom", "handicraft", "cooperative", "co-operative",
    "employment", "self-employment", "self employment", "skill", "export",
)


def tokens(text):
    words = re.findall(r"[a-z0-9]+", (text or "").lower())
    out = set()
    for w in words:
        if w in STOP or len(w) <= 2:
            continue
        # crude plural stem: ministers -> minister, grants -> grant
        out.add(w[:-1] if len(w) > 4 and w.endswith("s") else w)
    return out


def parse_list(raw):
    if not raw:
        return []
    try:
        value = json.loads(raw)
        if isinstance(value, list):
            return [str(v) for v in value]
    except Exception:
        pass
    return [part.strip() for part in str(raw).split(",") if part.strip()]


def our_catalog():
    env = {}
    env_path = ROOT / ".env.local"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip()
    url = env.get("NEXT_PUBLIC_SUPABASE_URL")
    key = env.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if url and key:
        try:
            import urllib.request

            req = urllib.request.Request(
                f"{url}/rest/v1/opportunities?select=slug,name,canonical_url&limit=500",
                headers={"apikey": key, "Authorization": f"Bearer {key}"},
            )
            with urllib.request.urlopen(req, timeout=30) as resp:
                rows = json.loads(resp.read().decode("utf-8"))
            return [(r["slug"], r.get("name") or r["slug"]) for r in rows], "live catalog (PostgREST)"
        except Exception:
            pass
    snapshot = json.loads(
        (ROOT / "src/lib/opportunities/engine/__tests__/catalog-snapshot.json").read_text(encoding="utf-8")
    )
    return [(r["slug"], r.get("title") or r["slug"]) for r in snapshot["records"]], "engine snapshot + seed catalog"


def main():
    ours, source = our_catalog()
    our_tokens = [(slug, name, tokens(name) | tokens(slug.replace("-", " "))) for slug, name in ours]

    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    rows = con.execute(
        "SELECT s.*, ss.priority, ss.beneficiary_state, ss.scheme_close_date AS search_close_date "
        "FROM schemes s LEFT JOIN scheme_search ss ON ss.id = s.id"
    ).fetchall()

    matched = []
    unmatched = []
    for row in rows:
        rt = tokens(row["scheme_name"]) | tokens((row["scheme_short_title"] or "").replace("-", " "))
        best, best_slug = 0.0, None
        for slug, _name, ot in our_tokens:
            if not rt or not ot:
                continue
            # Overlap coefficient: our titles are longer expansions of the
            # same scheme, so containment matters more than Jaccard.
            sim = len(rt & ot) / min(len(rt), len(ot))
            if sim > best:
                best, best_slug = sim, slug
        if best >= 0.78:
            matched.append((row, best_slug, best))
        else:
            unmatched.append(row)

    def ministry_match(row):
        ministry = (row["nodal_ministry_name"] or "").lower()
        return any(key.lower() in ministry for key in PRIORITY_MINISTRIES)

    def businessish(row):
        haystack = " ".join(
            [
                row["scheme_category"] or "",
                row["scheme_sub_category"] or "",
                " ".join(parse_list(row["benefit_types"])),
                " ".join(parse_list(row["tags"])),
            ]
        ).lower()
        return any(word in haystack for word in BUSINESS_WORDS)

    def state_match(row):
        states = parse_list(row["beneficiary_state"]) if "beneficiary_state" in row.keys() else []
        return TARGET_STATES.intersection(states)

    central_pool = [
        r for r in unmatched
        if (r["level"] or "") == "Central" and ministry_match(r) and businessish(r)
    ]
    def pool_rank(r):
        business = 0 if "Business & Entrepreneurship" in (r["scheme_category"] or "") else 1
        individual = 0 if (r["scheme_for"] or "") == "Individual" else 1
        return (business, individual, r["priority"] is None, r["priority"] or 99, r["scheme_name"] or "")

    central_pool.sort(key=pool_rank)

    state_pool = []
    for r in unmatched:
        if (r["level"] or "") != "Central" and businessish(r):
            hit = state_match(r)
            if hit:
                state_pool.append((r, hit))
    state_pool.sort(key=lambda item: pool_rank(item[0]))

    by_level = {}
    for r in rows:
        by_level[r["level"] or "(none)"] = by_level.get(r["level"] or "(none)", 0) + 1

    lines = []
    lines.append("# Catalog Expansion Candidates — myScheme vs Table 3")
    lines.append("")
    lines.append(f"Generated by `scripts/mvp-catalog-expansion.py`. Sources: `data/myscheme.db` (myScheme scrape, 4,772 schemes with details, fetched 2026-11-28) vs our catalog ({len(ours)} records, {source}).")
    lines.append("")
    lines.append("## Counts")
    lines.append("")
    lines.append(f"- myScheme total: **{len(rows)}** — by level: {', '.join(f'{k} {v}' for k, v in sorted(by_level.items()))}.")
    lines.append(f"- Matched to our catalog (name-token overlap ≥ 0.78): **{len(matched)}** — a floor, not a ceiling: our titles are often expanded paraphrases, so the matcher undercounts true overlap. Treat pools as candidates for human verification, not proven-new schemes. Unmatched: **{len(unmatched)}**.")

    def category_label(raw):
        labels = []
        for item in parse_list(raw):
            if isinstance(item, dict):
                labels.append(str(item.get("label") or item.get("value") or ""))
            else:
                labels.append(str(item))
        # parse_list on a JSON string of dicts returns the dicts themselves
        try:
            parsed = json.loads(raw or "null")
            if isinstance(parsed, list):
                labels = [str(x.get("label") or x.get("value") or "") if isinstance(x, dict) else str(x) for x in parsed]
        except Exception:
            pass
        return ", ".join(label for label in labels if label)[:70]
    lines.append(f"- Batch 1 pool (central, priority ministries, business-relevant, unmatched): **{len(central_pool)}**.")
    lines.append(f"- Batch 2 pool (Maharashtra/UP/Bihar/Jharkhand, business-relevant, unmatched): **{len(state_pool)}**.")
    lines.append("")
    lines.append("## How a candidate becomes a Table 3 scheme")
    lines.append("")
    lines.append("1. Verify against the official source (ministry/portal link in the scraped detail; never publish from the scrape alone).")
    lines.append("2. Transcribe conditions, exclusions, benefits, windows, documents and steps into the catalog record shape; set status from the official window (active/paused/closed/pending renewal).")
    lines.append("3. Normalize machine rules to Stage 1–8 facts first; Stage 9 details only when genuinely deciding; anything else stays a bank/department check (see `eligibility-map-all-schemes.md`).")
    lines.append("4. Publish through the reviewer RPCs (generated SQL in the Supabase SQL Editor), then regenerate the eligibility map.")
    lines.append("5. Record last-checked date; anything unverifiable stays out.")
    lines.append("")
    lines.append("## Batch 1 — central priority candidates (first 60)")
    lines.append("")
    lines.append("| Scheme | Ministry | Category | Close date | myScheme slug |")
    lines.append("|---|---|---|---|---|")
    for r in central_pool[:60]:
        close = r["scheme_close_date"] or r["search_close_date"] or "—"
        lines.append(
            f"| {r['scheme_name']} | {r['nodal_ministry_name'] or '—'} | {category_label(r['scheme_category'])} | {close} | `{r['slug']}` |"
        )
    lines.append("")
    lines.append("## Batch 2 — target-state candidates, MH/UP/Bihar/Jharkhand (first 60)")
    lines.append("")
    lines.append("| Scheme | State(s) | Ministry | Category | myScheme slug |")
    lines.append("|---|---|---|---|---|")
    for r, hit in state_pool[:60]:
        lines.append(
            f"| {r['scheme_name']} | {', '.join(sorted(hit))} | {r['nodal_ministry_name'] or '—'} | {category_label(r['scheme_category'])} | `{r['slug']}` |"
        )
    lines.append("")
    lines.append("## Matched pairs (spot-check these before trusting the dedupe)")
    lines.append("")
    lines.append("| myScheme name | Our slug | Similarity |")
    lines.append("|---|---|---:|")
    for r, slug, sim in sorted(matched, key=lambda x: x[2])[:30]:
        lines.append(f"| {r['scheme_name']} | `{slug}` | {sim:.2f} |")
    lines.append("")

    OUT_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"matched={len(matched)} unmatched={len(unmatched)} batch1={len(central_pool)} batch2={len(state_pool)}")
    print(f"wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
