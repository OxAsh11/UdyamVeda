"""Export data/myscheme.db to organized CSV + Markdown files."""
import csv, json, sqlite3, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
DB = DATA / "myscheme.db"
conn = sqlite3.connect(DB)
conn.row_factory = sqlite3.Row

def write_csv(name, rows, fieldnames):
    path = DATA / name
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        for r in rows:
            w.writerow({k: ("" if r[k] is None else r[k]) for k in fieldnames})
    print(f"  wrote {path} ({len(rows)} rows)")

# 1. schemes.csv
cols = ["id","slug","scheme_name","scheme_short_title","level","scheme_for",
        "nodal_ministry_name","nodal_department_name","scheme_category","scheme_sub_category",
        "scheme_open_date","scheme_close_date","benefit_types","tags",
        "brief_description","documents_md"]
rows = conn.execute(f"SELECT {','.join(cols)} FROM schemes ORDER BY nodal_ministry_name, scheme_name").fetchall()
write_csv("myscheme_schemes.csv", rows, cols)

# 2. scheme_faqs.csv
fcols = ["scheme_id","question","answer_md"]
frows = conn.execute("SELECT scheme_id, question, answer_md FROM scheme_faqs ORDER BY scheme_id, question").fetchall()
write_csv("myscheme_faqs.csv", frows, fcols)

# 3. facets.csv
fac = conn.execute("SELECT facet, label, count FROM facets ORDER BY facet, count DESC").fetchall()
write_csv("myscheme_facets.csv", fac, ["facet","label","count"])

# 4. Markdown index (grouped by ministry)
lines = []
lines.append("# myScheme Catalog Index")
lines.append("")
lines.append(f"Total schemes: **{conn.execute('SELECT COUNT(*) FROM schemes').fetchone()[0]}**")
lines.append(f"Total FAQs: **{conn.execute('SELECT COUNT(*) FROM scheme_faqs').fetchone()[0]}**")
lines.append(f"Ministries: **{conn.execute('SELECT COUNT(DISTINCT nodal_ministry_name) FROM schemes').fetchone()[0]}**")
lines.append("")
lines.append("Generated from `data/myscheme.db`. Columns: Name | Level | For | Closes.")
lines.append("")

groups = conn.execute("""
    SELECT COALESCE(nodal_ministry_name,'(State/UT or unspecified)') AS m, COUNT(*) c
    FROM schemes GROUP BY m ORDER BY c DESC
""").fetchall()

for g in groups:
    ministry = g["m"]
    lines.append(f"## {ministry} ({g['c']})")
    lines.append("")
    lines.append("| Scheme | Level | For | Closes | Slug |")
    lines.append("|---|---|---|---|---|")
    for r in conn.execute("""
        SELECT scheme_name, level, scheme_for, scheme_close_date, slug
        FROM schemes WHERE COALESCE(nodal_ministry_name,'(State/UT or unspecified)')=?
        ORDER BY scheme_name
    """, (ministry,)):
        name = (r["scheme_name"] or "").replace("|", "\\|")
        closes = r["scheme_close_date"] or "—"
        lines.append(f"| {name} | {r['level'] or '—'} | {r['scheme_for'] or '—'} | {closes} | `{r['slug']}` |")
    lines.append("")

md_path = DATA / "myscheme_index.md"
md_path.write_text("\n".join(lines), encoding="utf-8")
print(f"  wrote {md_path} ({len(lines)} lines)")

print("\nDone. Files in data/:")
for p in sorted(DATA.glob("myscheme_*")):
    print(f"  {p.name}  ({p.stat().st_size/1024:.1f} KB)")
