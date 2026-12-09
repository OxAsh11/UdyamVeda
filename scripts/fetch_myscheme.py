"""
Fetch all schemes + complete details from the myScheme API (via API Setu public endpoint)
and store them in a local SQLite database for product development.

Usage:
    python scripts/fetch_myscheme.py                 # full run (resumable)
    python scripts/fetch_myscheme.py --phase search  # only paginate search index
    python scripts/fetch_myscheme.py --phase detail  # only fetch details for pending schemes
    python scripts/fetch_myscheme.py --status        # print progress

Env:
    MYSCHEME_API_KEY  (default: the public client key the portal itself uses)
"""
import argparse
import json
import logging
import os
import random
import sqlite3
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "myscheme.db"
PROGRESS_PATH = DATA_DIR / "myscheme_progress.json"
LOG_PATH = DATA_DIR / "myscheme_fetch.log"

API_BASE = "https://api.myscheme.gov.in"
SEARCH_URL = f"{API_BASE}/search/v6/schemes"
API_KEY = os.environ.get("MYSCHEME_API_KEY", "tYTy5eEhlu9rFjyxuCr7ra7ACp4dv1RH8gWuHTDc")

HEADERS = {
    "Accept": "application/json",
    "Origin": "https://www.myscheme.gov.in",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "X-Api-Key": API_KEY,
}

RATE_LIMIT = 0.05
WORKERS = 6
MAX_RETRIES = 5

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    handlers=[logging.FileHandler(LOG_PATH, encoding="utf-8"), logging.StreamHandler(sys.stdout)],
)
log = logging.getLogger("myscheme")


def db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA synchronous=NORMAL")
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS scheme_search (
        id TEXT PRIMARY KEY,
        slug TEXT,
        scheme_name TEXT,
        scheme_short_title TEXT,
        level TEXT,
        scheme_for TEXT,
        nodal_ministry_name TEXT,
        scheme_category TEXT,
        scheme_close_date TEXT,
        priority INTEGER,
        beneficiary_state TEXT,
        brief_description TEXT,
        tags TEXT,
        fetched_detail INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS schemes (
        id TEXT PRIMARY KEY,
        slug TEXT,
        status TEXT,
        status_code INTEGER,
        error_description TEXT,
        scheme_name TEXT,
        scheme_short_title TEXT,
        level TEXT,
        scheme_for TEXT,
        nodal_ministry_name TEXT,
        nodal_department_name TEXT,
        scheme_category TEXT,
        scheme_sub_category TEXT,
        scheme_open_date TEXT,
        scheme_close_date TEXT,
        target_beneficiaries TEXT,
        tags TEXT,
        benefit_types TEXT,
        brief_description TEXT,
        detailed_description_md TEXT,
        benefits_md TEXT,
        exclusions_md TEXT,
        eligibility_description_md TEXT,
        raw_detail TEXT,
        raw_documents TEXT,
        raw_faqs TEXT,
        raw_application_channels TEXT,
        documents_md TEXT,
        fetched_at TEXT
    );
    CREATE TABLE IF NOT EXISTS scheme_faqs (
        scheme_id TEXT,
        question TEXT,
        answer_md TEXT,
        PRIMARY KEY (scheme_id, question)
    );
    CREATE TABLE IF NOT EXISTS facets (
        facet TEXT,
        label TEXT,
        count INTEGER,
        PRIMARY KEY (facet, label)
    );
    CREATE INDEX IF NOT EXISTS idx_search_slug ON scheme_search(slug);
    CREATE INDEX IF NOT EXISTS idx_schemes_slug ON schemes(slug);
    """)
    conn.commit()
    return conn


def load_progress():
    if PROGRESS_PATH.exists():
        return json.loads(PROGRESS_PATH.read_text(encoding="utf-8"))
    return {"search_done": False, "last_from": 0, "total": None, "detail_done_ids": []}


def save_progress(p):
    PROGRESS_PATH.write_text(json.dumps(p, indent=2), encoding="utf-8")


def http_get(url, params=None, timeout=30):
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            r = requests.get(url, params=params, headers=HEADERS, timeout=timeout)
            if r.status_code == 429:
                wait = 2 ** attempt + random.random()
                time.sleep(wait)
                continue
            if r.status_code >= 500:
                wait = 2 ** attempt + random.random()
                time.sleep(wait)
                continue
            time.sleep(RATE_LIMIT)
            return r
        except requests.RequestException as e:
            wait = 2 ** attempt + random.random()
            time.sleep(wait)
    raise RuntimeError(f"failed after retries: {url}")


def safe_json(r):
    if r is None or getattr(r, "status_code", 0) != 200:
        return {}
    t = (r.text or "").strip()
    if not t.startswith("{"):
        return {}
    try:
        return r.json()
    except Exception:
        return {}


def phase_search(conn, progress):
    log.info("=== PHASE 1: search index ===")
    total = None
    from_ = progress.get("last_from", 0)
    page_size = 100
    while True:
        r = http_get(SEARCH_URL, params={
            "lang": "en", "q": "[]", "keyword": "", "sort": "schemename-asc",
            "from": from_, "size": page_size,
        })
        if r.status_code != 200:
            log.error("search HTTP %s: %s", r.status_code, r.text[:300])
            break
        data = safe_json(r)
        if data.get("status") != "Success":
            log.error("search status: %s", data)
            break
        d = data["data"]
        summary = d["summary"]
        total = summary["total"]
        hits = d["hits"]["items"]
        if not hits:
            break
        for h in hits:
            f = h["fields"]
            conn.execute(
                """INSERT OR REPLACE INTO scheme_search
                   (id, slug, scheme_name, scheme_short_title, level, scheme_for,
                    nodal_ministry_name, scheme_category, scheme_close_date, priority,
                    beneficiary_state, brief_description, tags, fetched_detail)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,COALESCE((SELECT fetched_detail FROM scheme_search WHERE id=?),0))""",
                (
                    h["id"], f.get("slug"), f.get("schemeName"), f.get("schemeShortTitle"),
                    f.get("level"), f.get("schemeFor"), f.get("nodalMinistryName"),
                    json.dumps(f.get("schemeCategory", [])), f.get("schemeCloseDate"),
                    f.get("priority"), json.dumps(f.get("beneficiaryState", [])),
                    f.get("briefDescription"), json.dumps(f.get("tags", [])), h["id"],
                ),
            )
        if from_ == 0:
            for facet in d.get("facets", []):
                for e in facet.get("entries", []):
                    conn.execute(
                        "INSERT OR REPLACE INTO facets(facet,label,count) VALUES (?,?,?)",
                        (facet.get("identifier"), e.get("label"), e.get("count")),
                    )
        conn.commit()
        from_ += len(hits)
        progress["last_from"] = from_
        progress["total"] = total
        save_progress(progress)
        log.info("search: %d/%d (page from=%d)", from_, total, from_ - len(hits))
        if from_ >= total:
            break
    progress["search_done"] = True
    save_progress(progress)
    log.info("search index complete: %d schemes", total)


def fetch_raw(sid, slug):
    r = http_get(f"{API_BASE}/schemes/v6/public/schemes", params={"slug": slug, "lang": "en"})
    detail = safe_json(r)
    data = detail.get("data", {}) if isinstance(detail, dict) else {}
    doc_id = data.get("_id") if isinstance(data, dict) else None

    docs = {}
    if doc_id:
        r2 = http_get(f"{API_BASE}/schemes/v6/public/schemes/{doc_id}/documents", params={"lang": "en"})
        docs = safe_json(r2)
    faqs = {}
    if doc_id:
        r3 = http_get(f"{API_BASE}/schemes/v6/public/schemes/{doc_id}/faqs", params={"lang": "en"})
        faqs = safe_json(r3)
    channels = {}
    if doc_id:
        r4 = http_get(f"{API_BASE}/schemes/v6/public/schemes/{doc_id}/applicationchannel")
        channels = safe_json(r4)
    return detail, docs, faqs, channels


def write_detail(conn, sid, slug, detail, docs, faqs, channels):
    data = detail.get("data", {}) if isinstance(detail, dict) else {}
    en = data.get("en", {}) if isinstance(data, dict) else {}
    bd = en.get("basicDetails", {}) or {}
    sc = en.get("schemeContent", {}) or {}
    ec = en.get("eligibilityCriteria", {}) or {}

    docs_en = (docs.get("data", {}) or {}).get("en", {}) if isinstance(docs, dict) else {}
    faqs_en = (faqs.get("data", {}) or {}).get("en", {}) if isinstance(faqs, dict) else {}

    docs_md = docs_en.get("documentsRequired_md") or docs_en.get("documents_required_md")
    faq_list = faqs_en.get("faqs", []) or []

    conn.execute(
        """INSERT OR REPLACE INTO schemes
           (id, slug, status, status_code, error_description,
            scheme_name, scheme_short_title, level, scheme_for,
            nodal_ministry_name, nodal_department_name, scheme_category,
            scheme_sub_category, scheme_open_date, scheme_close_date,
            target_beneficiaries, tags, benefit_types, brief_description,
            detailed_description_md, benefits_md, exclusions_md,
            eligibility_description_md, raw_detail, raw_documents, raw_faqs,
            raw_application_channels, documents_md, fetched_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (
            sid, (data.get("slug") if isinstance(data, dict) else None) or slug,
            detail.get("status"), detail.get("statusCode"), detail.get("errorDescription"),
            bd.get("schemeName"), bd.get("schemeShortTitle"),
            (bd.get("level") or {}).get("label") if isinstance(bd.get("level"), dict) else bd.get("level"),
            bd.get("schemeFor"),
            (bd.get("nodalMinistryName") or {}).get("label") if isinstance(bd.get("nodalMinistryName"), dict) else bd.get("nodalMinistryName"),
            (bd.get("nodalDepartmentName") or {}).get("label") if isinstance(bd.get("nodalDepartmentName"), dict) else bd.get("nodalDepartmentName"),
            json.dumps(bd.get("schemeCategory", [])),
            json.dumps(bd.get("schemeSubCategory", [])),
            bd.get("schemeOpenDate"), bd.get("schemeCloseDate"),
            json.dumps(bd.get("targetBeneficiaries", [])),
            json.dumps(bd.get("tags", []) if isinstance(bd.get("tags"), list) else []),
            (bd.get("benefitTypes") or {}).get("label") if isinstance(bd.get("benefitTypes"), dict) else bd.get("benefitTypes"),
            sc.get("briefDescription"),
            sc.get("detailedDescription_md"),
            sc.get("benefits_md"),
            sc.get("exclusions_md"),
            ec.get("eligibilityDescription_md"),
            json.dumps(detail, ensure_ascii=False),
            json.dumps(docs, ensure_ascii=False),
            json.dumps(faqs, ensure_ascii=False),
            json.dumps(channels, ensure_ascii=False),
            docs_md,
            time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        ),
    )
    for fq in faq_list:
        q = fq.get("question")
        ans = fq.get("answer_md")
        if not ans:
            ans = ""
        if q:
            conn.execute(
                "INSERT OR REPLACE INTO scheme_faqs(scheme_id, question, answer_md) VALUES (?,?,?)",
                (sid, q, ans),
            )
    conn.execute("UPDATE scheme_search SET fetched_detail=1 WHERE id=?", (sid,))
    conn.commit()


def phase_detail(conn, progress):
    log.info("=== PHASE 2: fetch details (concurrent) ===")
    done = set(progress.get("detail_done_ids", []))
    rows = conn.execute("SELECT id, slug FROM scheme_search").fetchall()
    pending = [(sid, slug) for sid, slug in rows if sid not in done]
    log.info("pending details: %d (done %d)", len(pending), len(done))

    lock = __import__("threading").Lock()

    def worker(item):
        sid, slug = item
        try:
            detail, docs, faqs, channels = fetch_raw(sid, slug)
            with lock:
                write_detail(conn, sid, slug, detail, docs, faqs, channels)
                done.add(sid)
                progress["detail_done_ids"] = list(done)
                if len(done) % 25 == 0:
                    save_progress(progress)
            return sid, None
        except Exception as e:
            log.exception("failed detail %s: %s", sid, e)
            return sid, str(e)

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = [ex.submit(worker, item) for item in pending]
        completed = 0
        for fut in as_completed(futures):
            sid, err = fut.result()
            completed += 1
            if err:
                log.error("FAILED %s: %s", sid, err)
            else:
                log.info("detail %d/%d: %s", completed, len(pending), sid)
    progress["detail_done"] = True
    save_progress(progress)
    log.info("detail phase complete")


def status(conn, progress):
    sc = conn.execute("SELECT COUNT(*) FROM scheme_search").fetchone()[0]
    sd = conn.execute("SELECT COUNT(*) FROM schemes").fetchone()[0]
    faq = conn.execute("SELECT COUNT(*) FROM scheme_faqs").fetchone()[0]
    done = len(progress.get("detail_done_ids", []))
    print(f"search rows: {sc}")
    print(f"detail rows: {sd}")
    print(f"faq rows: {faq}")
    print(f"progress: search_done={progress.get('search_done')} last_from={progress.get('last_from')} total={progress.get('total')}")
    print(f"detail done ids: {done}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--phase", choices=["search", "detail", "all"], default="all")
    ap.add_argument("--status", action="store_true")
    args = ap.parse_args()

    conn = db()
    progress = load_progress()

    if args.status:
        status(conn, progress)
        return

    if args.phase in ("search", "all"):
        if not progress.get("search_done"):
            phase_search(conn, progress)
        else:
            log.info("search already done; skipping")

    if args.phase in ("detail", "all"):
        phase_detail(conn, progress)

    status(conn, progress)
    log.info("DONE")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        log.warning("interrupted by user; progress saved")
        sys.exit(0)
