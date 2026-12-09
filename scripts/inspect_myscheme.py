"""Quick inspector for data/myscheme.db. Usage: python scripts/inspect_myscheme.py [slug-or-id]"""
import sqlite3, json, sys, textwrap
sys.stdout.reconfigure(encoding='utf-8')
from pathlib import Path

DB = Path(__file__).resolve().parent.parent / "data" / "myscheme.db"
conn = sqlite3.connect(DB)
conn.row_factory = sqlite3.Row

def tables():
    print("=== TABLES ===")
    for (name,) in conn.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"):
        n = conn.execute(f"SELECT COUNT(*) FROM {name}").fetchone()[0]
        print(f"  {name}: {n} rows")

def sample(n=5):
    print(f"\n=== SAMPLE SCHEMES ({n}) ===")
    for r in conn.execute("SELECT scheme_name, nodal_ministry_name, level, scheme_for, scheme_close_date FROM schemes LIMIT ?", (n,)):
        print(f"  • {r['scheme_name']}")
        print(f"      ministry: {r['nodal_ministry_name']} | level: {r['level']} | for: {r['scheme_for']} | closes: {r['scheme_close_date']}")

def facets():
    print("\n=== TOP STATES ===")
    for r in conn.execute("SELECT label, count FROM facets WHERE facet='beneficiaryState' ORDER BY count DESC LIMIT 8"):
        print(f"  {r['label']}: {r['count']}")
    print("\n=== TOP MINISTRIES ===")
    for r in conn.execute("SELECT nodal_ministry_name, COUNT(*) c FROM schemes WHERE nodal_ministry_name IS NOT NULL GROUP BY nodal_ministry_name ORDER BY c DESC LIMIT 8"):
        print(f"  {r['nodal_ministry_name']}: {r['c']}")

def detail(key):
    r = conn.execute("SELECT * FROM schemes WHERE slug=? OR id=?", (key, key)).fetchone()
    if not r:
        print(f"No scheme found for '{key}'")
        return
    print(f"\n=== {r['scheme_name']} ===")
    print(f"  slug: {r['slug']}  |  id: {r['id']}")
    print(f"  ministry: {r['nodal_ministry_name']}  |  dept: {r['nodal_department_name']}")
    print(f"  level: {r['level']}  |  for: {r['scheme_for']}  |  benefit type: {r['benefit_types']}")
    print(f"  open: {r['scheme_open_date']}  |  close: {r['scheme_close_date']}")
    print(f"  categories: {r['scheme_category']}")
    print(f"  tags: {r['tags']}")
    print(f"\n  brief: {textwrap.shorten(r['brief_description'] or '', 200)}")
    print(f"\n  benefits (md):\n{textwrap.indent((r['benefits_md'] or '')[:600], '    ')}")
    print(f"\n  documents (md):\n{textwrap.indent((r['documents_md'] or '')[:400], '    ')}")
    nfaq = conn.execute("SELECT COUNT(*) FROM scheme_faqs WHERE scheme_id=?", (r['id'],)).fetchone()[0]
    print(f"\n  FAQs: {nfaq}")
    for q in conn.execute("SELECT question, answer_md FROM scheme_faqs WHERE scheme_id=? LIMIT 2", (r['id'],)):
        print(f"    Q: {textwrap.shorten(q['question'], 120)}")
        print(f"    A: {textwrap.shorten(q['answer_md'] or '', 120)}")

if __name__ == "__main__":
    tables()
    sample()
    facets()
    if len(sys.argv) > 1:
        detail(sys.argv[1])
    else:
        print("\nTip: pass a slug/id to see full detail, e.g.:")
        print("  python scripts/inspect_myscheme.py pm-kisan")
