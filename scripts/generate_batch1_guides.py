"""
Generate deep-template guides for the remaining Batch 1 schemes.

Input:  data/myscheme-export-v2/schemes.jsonl.gz (v2 re-export),
        data/myscheme-export-v2/batch1-candidates.csv (scope-corrected
        Batch 1: Central + in-scope + gate-pass + not curated-duplicate),
        data/myscheme.db faqs, live sitemap for curated related links.
Output: src/lib/enriched/batch1-guides.json (EnrichedGuide[] JSON;
        the 6 hand-written pilots in pilot-guides.ts take precedence and
        are excluded here).

Every field is built only from the scheme's own v2 source fields.
Extracted amounts are copied, never invented; the worked example only
does arithmetic on a rate actually stated in the source benefits text.
Sections with no sourced content are left empty and the UI renders an
explicit "not stated in the source listing" note.
"""

import csv
import gzip
import json
import re
import sqlite3
import sys
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
V2_PATH = ROOT / "data" / "myscheme-export-v2" / "schemes.jsonl.gz"
CANDIDATES_PATH = ROOT / "data" / "myscheme-export-v2" / "batch1-candidates.csv"
OUT_PATH = ROOT / "src" / "lib" / "enriched" / "batch1-guides.json"
DB_PATH = ROOT / "data" / "myscheme.db"
PILOT_SLUGS = {"pliwg", "idex", "leaaps", "aa", "ttdf", "aogeusy"}


def slugify(text):
    text = (text or "").lower().replace("&", " and ")
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return re.sub(r"-{2,}", "-", text).strip("-")


def truncate_slug(slug, limit=90):
    if len(slug) <= limit:
        return slug
    cut = slug[:limit]
    if "-" in cut:
        cut = cut.rsplit("-", 1)[0]
    return cut.strip("-") or slug[:limit]


def clean_md(text):
    if not text:
        return ""
    import html as html_lib
    text = html_lib.unescape(html_lib.unescape(text))
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"[*_`>#]+", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip(" \t\r\n-•·")


def clip(text, limit):
    if len(text) <= limit:
        return text
    cut = text[:limit]
    boundary = cut.rfind(" ")
    return (cut[:boundary] if boundary > limit * 0.6 else cut).rstrip(" ,;:") + "…"


def split_items(md, cap=8, char_cap=260):
    if not md:
        return []
    text = md.replace("\r\n", "\n")
    parts = re.split(r"\n\s*(?:[-*•]|\d+[.)])\s+", "\n" + text)
    items = []
    for part in parts:
        cleaned = clean_md(part)
        # Drop residual list numbering fragments and tiny leftovers.
        cleaned = re.sub(r"^\d+\s+", "", cleaned)
        if len(cleaned) < 12:
            continue
        # Drop lead-in fragments ("The scheme provides following benefits:")
        if cleaned.endswith(":") and len(cleaned.split()) < 12:
            continue
        items.append(clip(cleaned, char_cap))
        if len(items) >= cap:
            break
    if not items:
        first = clean_md(text)[:char_cap]
        if len(first) >= 12:
            items = [first]
    return items


def split_paragraphs(md, cap=2, char_cap=700):
    if not md:
        return []
    paras = []
    for chunk in re.split(r"\n\s*\n", md):
        cleaned = clean_md(chunk)
        if len(cleaned) >= 40:
            paras.append(cleaned[:char_cap])
        if len(paras) >= cap:
            break
    return paras


def split_steps(md):
    if not md:
        return []
    text = md.replace("\r\n", "\n")
    chunks = re.split(r"(?m)(?=^\s*(?:\*\*Step|\*\s*Step|Step\s*\d+|STEP\s*\d+))", text)
    steps = []
    for chunk in chunks:
        url_match = re.search(r"\((https?://[^)\s]+)\)", chunk)
        cleaned = clean_md(chunk)
        cleaned = re.sub(r"^Step\s*\d+\s*[:\-.]?\s*", "", cleaned, flags=re.I)
        if len(cleaned) < 15:
            continue
        # Title = up to first sentence/clause, description = remainder.
        m = re.split(r"(?<=[.!?])\s+|:\s+", cleaned, maxsplit=1)
        title = m[0][:110].strip(" .")
        description = (m[1] if len(m) > 1 else "")[:300].strip()
        step = {"title": title or cleaned[:110]}
        if description and description != title:
            step["description"] = description
        if url_match:
            step["url"] = url_match.group(1)
        steps.append(step)
        if len(steps) >= 8:
            break
    if not steps:
        for item in split_items(md, cap=6, char_cap=240):
            steps.append({"title": item[:110]})
    return steps


AMOUNT_RE = re.compile(
    r"(?:₹|Rs\.?|INR)\s?\d[\d,]*(?:\.\d+)?\s*(?:crore|lakh|lakhs|cr)?|\d+(?:\.\d+)?\s*%",
    re.I,
)


def extract_amount(text):
    m = AMOUNT_RE.search(text or "")
    return m.group(0).strip() if m else None


def category_key(row):
    blob = " ".join(
        (row.get("category_labels") or []) + (row.get("sub_category_labels") or [])
        + (row.get("benefit_type_labels") or []) + [row.get("scheme_name") or ""]
    ).lower()
    if any(w in blob for w in ["loan", "credit", "guarantee", "finance", "refinance"]):
        return "loan_credit", "Loans & credit"
    if any(w in blob for w in ["subsidy", "incentive", "pli", "production linked", "duty", "exemption"]):
        return "subsidy_incentive", "Subsidies & incentives"
    if any(w in blob for w in ["tax", "income tax"]):
        return "tax", "Tax benefits"
    if any(w in blob for w in ["incubat", "accelerat", "mentor"]):
        return "incubation", "Incubation & mentoring"
    if any(w in blob for w in ["export", "procurement", "tender", "market", "award", "exhibition"]):
        return "market_access", "Market access & procurement"
    if any(w in blob for w in ["registration", "licence", "license", "certification", "compliance"]):
        return "registration_compliance", "Registration & compliance"
    if any(w in blob for w in ["skill", "training", "apprentice"]):
        return "skills", "Skills & training"
    if any(w in blob for w in ["grant", "fund", "award for", "research"]):
        return "grant", "Grants & awards"
    return "enterprise_support", "Technology & enterprise support"


def fetch_curated_by_authority():
    """Canonical reviewed paths grouped by authority segment, from the live sitemap."""
    try:
        req = urllib.request.Request(
            "https://udyamveda.in/sitemap.xml", headers={"User-Agent": "Mozilla/5.0"}
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            xml = resp.read().decode("utf-8", errors="replace")
    except Exception:
        return {}
    grouped = {}
    for url in re.findall(r"<loc>(https://udyamveda\.in(/schemes/[^<]+))</loc>", xml):
        path = url[1]
        parts = [p for p in path.split("/") if p]
        if len(parts) == 4 and parts[0] == "schemes":  # schemes/scope/authority/scheme
            grouped.setdefault(parts[2], []).append(path)
    return grouped


def main():
    candidates = []
    with open(CANDIDATES_PATH, encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            if row["slug"] not in PILOT_SLUGS:
                candidates.append(row["slug"])
    wanted = set(candidates)

    rows = {}
    with gzip.open(V2_PATH, "rt", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r.get("slug") in wanted:
                rows[r["slug"]] = r

    faqs_by_id = {}
    if DB_PATH.exists():
        con = sqlite3.connect(DB_PATH)
        for slug, row in rows.items():
            faqs = con.execute(
                "SELECT question, answer_md FROM scheme_faqs WHERE scheme_id=? ORDER BY question",
                (row["id"],),
            ).fetchall()
            picked = []
            for q, a in faqs:
                answer = clean_md(a or "")
                if 30 <= len(answer) <= 700:
                    picked.append({"question": q.strip(), "answer": clip(answer, 420)})
                if len(picked) >= 5:
                    break
            faqs_by_id[row["id"]] = picked

    curated_by_authority = fetch_curated_by_authority()

    guides = []
    used_paths = set()
    for slug in candidates:
        row = rows.get(slug)
        if not row:
            print("missing v2 row for", slug)
            continue
        name = clean_md(row.get("scheme_name")) or slug
        ministry = clean_md(row.get("nodal_ministry_name")) or "Government of India"
        department = clean_md(row.get("nodal_department_name")) or None
        authority_label = ministry
        authority_slug = slugify(ministry) or slugify(department or "government")
        path_slug = truncate_slug(slugify(name)) or slug
        base_path = f"/schemes/india/{authority_slug}/{path_slug}"
        suffix = 2
        while base_path in used_paths:
            path_slug = f"{path_slug}-{suffix}"
            base_path = f"/schemes/india/{authority_slug}/{path_slug}"
            suffix += 1
        used_paths.add(base_path)

        cat_key, cat_label = category_key(row)
        benefits = split_items(row.get("benefits_md"), cap=6, char_cap=240)
        eligibility = split_items(row.get("eligibility_description_md"), cap=8, char_cap=280)
        exclusions = split_items(row.get("exclusions_md"), cap=4, char_cap=240)
        documents = split_items(row.get("documents_md"), cap=10, char_cap=160)
        detailed = split_paragraphs(row.get("detailed_description_md"), cap=2, char_cap=650)
        brief = clip(clean_md(row.get("brief_description")), 340)
        summary = brief or (clip(detailed[0], 340) if detailed else f"{name} under {ministry}.")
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

        # Fees/timeline/selection: only sentences that actually mention them.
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

        # Worked example: journey template; arithmetic only on a stated %.
        worked = [
            f"Illustrative journey: an eligible applicant prepares the documents listed below, applies ({row.get('application_mode') or 'as notified'}), and tracks the outcome through the official source. Confirm amounts, eligibility and the current window in the official guidelines before applying."
        ]
        pct_match = re.search(r"(\d+(?:\.\d+)?)\s*%", " ".join(benefits))
        if pct_match:
            pct = float(pct_match.group(1))
            worked.append(
                f"Money arithmetic at the stated rate: {pct:g}% of an illustrative ₹1,00,00,000 base is ₹{pct * 100000:,.0f} — before any caps, thresholds or conditions in the guidelines, which govern the actual entitlement."
            )

        targets = []
        try:
            parsed = json.loads(row.get("target_beneficiaries") or "[]")
            targets = [x.get("label") for x in parsed if isinstance(x, dict) and x.get("label")]
        except Exception:
            targets = []

        guide = {
            "myschemeSlug": slug,
            "name": name,
            "shortName": clean_md(row.get("scheme_short_title"))[:60] if row.get("scheme_short_title") and len(clean_md(row.get("scheme_short_title"))) >= 3 else name[:70],
            "ministry": ministry,
            **({"department": department} if department else {}),
            "scopeSlug": "india",
            "scopeLabel": "India",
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
            "faqs": faqs_by_id.get(row["id"], []),
            "references": [
                {"title": (ref.get("title") or "Official source").strip(), "url": ref["url"]}
                for ref in (row.get("references") or [])[:6] if ref.get("url")
            ] or [{"title": "myScheme listing", "url": f"https://www.myscheme.gov.in/schemes/{slug}"}],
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
                [{"title": s["title"]} for s in steps[-2:]] and [
                    f"Keep the acknowledgement from the final step ({steps[-1]['title']}) safe and track the application on the official portal."
                ] + (["Follow the post-application compliance/reporting terms in the official guidelines."] if steps else [])
            ),
            "workedExample": worked,
            "compareWith": [],
        }
        guides.append(guide)

    # Second pass: related + compare links (same authority curated / same category guides).
    for guide in guides:
        related = []
        for path in curated_by_authority.get(guide["authoritySlug"], [])[:2]:
            label = " ".join(w.capitalize() for w in path.rsplit("/", 1)[-1].split("-"))
            related.append({"label": label, "path": path})
        same_category = [
            g for g in guides
            if g["categoryKey"] == guide["categoryKey"] and g["myschemeSlug"] != guide["myschemeSlug"]
        ][:2]
        for other in same_category:
            related.append({
                "label": other["shortName"],
                "path": f"/schemes/{other['scopeSlug']}/{other['authoritySlug']}/{other['pathSlug']}",
            })
        guide["relatedPaths"] = related[:4]
        if curated_by_authority.get(guide["authoritySlug"]):
            first = curated_by_authority[guide["authoritySlug"]][0]
            label = " ".join(w.capitalize() for w in first.rsplit("/", 1)[-1].split("-"))
            guide["compareWith"] = [{
                "title": label,
                "path": first,
                "points": [
                    f"Administered by the same authority ({guide['authorityLabel']}).",
                    "Compare benefit, eligibility and the current application window in both official guidelines before choosing — amounts and conditions differ by scheme.",
                ],
            }]

    OUT_PATH.write_text(json.dumps(guides, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(guides)} guides -> {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
