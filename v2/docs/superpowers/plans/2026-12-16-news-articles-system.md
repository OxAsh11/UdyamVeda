# News & Articles System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Supabase-backed articles system (blogs/guides + news) with listing and detail pages, plus an automated PIB RSS sync script that feeds drafts into Supabase for manual review before publish.

**Architecture:** One `articles` table with a `type` column (`'guide' | 'news'`) drives all content surfaces. Pages are dynamic server components reading from Supabase. The sync script runs as a GitHub Actions cron, pulls PIB RSS, deduplicates by slug, and inserts drafts — humans publish via the Supabase dashboard. No new npm packages in the web app; the sync script uses `fast-xml-parser` (Node only, never bundled).

**Tech Stack:** Next.js 16.2 App Router · TypeScript · Supabase (postgres + anon key) · next-intl · Tailwind v4 · Node.js ESM scripts

**Spec:** Conversation context — manual-first articles system designed for future autopilot, SEO/AEO/GEO optimised, same code patterns as `src/lib/schemes.ts` and `src/app/[locale]/schemes/`.

## Global Constraints

- `npm run typecheck && npm run build` must pass clean after every task.
- No new npm packages in the web app (`package.json`). The sync script may add `fast-xml-parser` as a devDependency only.
- All user-facing strings use `t()` from next-intl. New keys go in `messages/en.json` first, then copied (same English value) to all 15 locale files: hi, bn, ta, te, mr, gu, kn, ml, pa, or, as, mai, kok, ne.
- Use `import { Link } from "@/../i18n/navigation"` for all internal links.
- Use server Supabase client (`import { createClient } from "@/lib/supabase/server"`) for all DB reads. Guard with env check (same pattern as `src/lib/schemes.ts` line 1-3).
- Design tokens only: `var(--surface)`, `var(--line)`, `var(--muted)`, `var(--brand)`, `var(--fg)`. No hardcoded colours.
- Mobile-first. All pages work at 320px. Touch targets ≥ 44px.
- `export const dynamic = "force-dynamic"` on all article pages (content changes without redeploy).
- Commit after every task: `"feat: <description>\n\nCo-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"`
- Never commit `.env.local` or any secret.
- Scheme data in Supabase is never touched by this plan.

## Review Focus

- **Slug collision on sync:** PIB RSS items have no guaranteed unique ID; slug is derived from title. Two articles with near-identical titles must not overwrite each other. The upsert must use `onConflict: "slug"` and the slug derivation must be deterministic and collision-resistant (include date prefix).
- **Draft leaking to public:** `status = 'draft'` articles must never appear on listing or detail pages. Every query must filter `status = 'published'`. A missing filter would expose unpublished content.
- **Missing article 404:** `/blogs/nonexistent` and `/news/nonexistent` must return Next.js `notFound()`, not a crash or empty page.
- **Body rendering XSS:** Body text from RSS is untrusted. It must be rendered as plain text (not `dangerouslySetInnerHTML`) unless sanitised. Phase 1: render as `<p>` tags split on newlines.
- **Locale key missing:** If any of the 15 locale files is missing a new key, `next-intl` falls back silently to the key name, not English. After adding keys, run `npm run typecheck` to surface missing-key type errors.

---

## File Map

| File | Action | Purpose |
|---|---|---|
| `supabase/migrations/20261216000000_create_articles.sql` | CREATE | articles table DDL |
| `src/lib/types.ts` | MODIFY | add `Article` type |
| `src/lib/articles.ts` | CREATE | Supabase query functions |
| `src/components/article-card.tsx` | CREATE | shared card for blogs + news listings |
| `src/app/[locale]/blogs/page.tsx` | CREATE | blogs listing |
| `src/app/[locale]/blogs/[slug]/page.tsx` | CREATE | blog/guide detail |
| `src/app/[locale]/news/page.tsx` | CREATE | news listing |
| `src/app/[locale]/news/[slug]/page.tsx` | CREATE | news detail |
| `messages/en.json` | MODIFY | add `articles.*` keys |
| `messages/hi.json` … `messages/ne.json` | MODIFY (×15) | copy same English values |
| `scripts/sync-news.mjs` | CREATE | PIB RSS → Supabase drafts |
| `.github/workflows/sync-news.yml` | CREATE | weekly cron for sync script |

---

### Task 1: Migration + Article type

**Files:**
- Create: `supabase/migrations/20261216000000_create_articles.sql`
- Modify: `src/lib/types.ts`

**Interfaces:**
- Produces: `Article` type used by all later tasks

- [ ] **Step 1: Write the migration**

```sql
create table public.articles (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  type          text not null check (type in ('guide', 'news')),
  summary       text,
  body          text,
  source        text,
  source_url    text,
  tags          text[] default '{}',
  category      text,
  published_at  timestamptz,
  last_verified_at timestamptz,
  generated_by  text default 'human' check (generated_by in ('human', 'ai', 'api')),
  status        text default 'draft' check (status in ('draft', 'published')),
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

alter table public.articles enable row level security;
create policy "Public read published articles"
  on public.articles for select
  using (status = 'published');
create index on public.articles (type, status, published_at desc);
```

- [ ] **Step 2: Run migration against Supabase**

```bash
npx supabase db push
```
Expected: migration applied, `articles` table visible in dashboard.

- [ ] **Step 3: Add `Article` type to `src/lib/types.ts`**

```ts
export type Article = {
  id: string;
  slug: string;
  title: string;
  type: 'guide' | 'news';
  summary: string | null;
  body: string | null;
  source: string | null;
  source_url: string | null;
  tags: string[];
  category: string | null;
  published_at: string | null;
  last_verified_at: string | null;
  generated_by: 'human' | 'ai' | 'api';
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
};
```

- [ ] **Step 4: Typecheck**

```bash
npm run typecheck
```
Expected: no errors.

- [ ] **Step 5: Commit**

```
feat: add articles table migration and Article type
```

---

### Task 2: Data layer (`src/lib/articles.ts`)

**Files:**
- Create: `src/lib/articles.ts`

**Interfaces:**
- Consumes: `Article` from `src/lib/types.ts`
- Produces:
  - `getPublishedArticles(type: 'guide' | 'news', page?: number): Promise<{ items: Article[]; total: number; page: number; totalPages: number }>`
  - `getArticleBySlug(slug: string): Promise<Article | null>`

- [ ] **Step 1: Create `src/lib/articles.ts`**

Follow the exact same guard pattern as `src/lib/schemes.ts`:
```ts
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return <empty>;
const supabase = await createClient();
```

PAGE_SIZE = 12.

`getPublishedArticles`: filter `type = type`, `status = 'published'`, order `published_at desc`. Return `{ items, total, page, totalPages }`.

`getArticleBySlug`: filter `slug = slug`, `status = 'published'`, `.maybeSingle()`. Return `Article | null`.

- [ ] **Step 2: Typecheck**

```bash
npm run typecheck
```
Expected: no errors.

- [ ] **Step 3: Commit**

```
feat: add articles data layer
```

---

### Task 3: Article card + Blogs pages

**Files:**
- Create: `src/components/article-card.tsx`
- Create: `src/app/[locale]/blogs/page.tsx`
- Create: `src/app/[locale]/blogs/[slug]/page.tsx`

**Interfaces:**
- Consumes: `getPublishedArticles('guide')`, `getArticleBySlug(slug)` from Task 2
- Consumes: `Article` type from Task 1
- Produces: `<ArticleCard article={Article} />` — reused by Task 4

- [ ] **Step 1: Create `src/components/article-card.tsx`**

Props: `{ article: Article }`.

Renders:
- Type badge: "Guide" or "News" (from `article.type`)
- Title as `Link` to `/blogs/${article.slug}` or `/news/${article.slug}` depending on type
- Summary (truncated to 160 chars if needed)
- Source + `last_verified_at` formatted as "DD MMM YYYY" if present
- Tags as small chips (max 3)

Use design tokens only. Mobile-first card layout.

- [ ] **Step 2: Create `src/app/[locale]/blogs/page.tsx`**

`export const dynamic = "force-dynamic"`

Calls `getPublishedArticles('guide', page)`. Renders:
- Eyebrow: `t("articles.guidesEyebrow")`
- H1: `t("articles.guidesTitle")`
- Subtitle: `t("articles.guidesSubtitle", { count: total })`
- Grid of `<ArticleCard>` components
- Simple prev/next pagination if `totalPages > 1`
- If 0 results: `t("articles.noResults")`

Metadata: `title: t("articles.guidesMetaTitle")`, `description: t("articles.guidesMetaDesc")`

- [ ] **Step 3: Create `src/app/[locale]/blogs/[slug]/page.tsx`**

`export const dynamic = "force-dynamic"`

Calls `getArticleBySlug(slug)`. If null: `notFound()`.

Renders:
- Breadcrumb: `Home › Guides › {article.title}`
- Type badge
- H1: `article.title`
- Meta row: source, `published_at` formatted, `last_verified_at` if different
- Body: split `article.body` on `\n\n`, render each chunk as `<p>` (plain text, no dangerouslySetInnerHTML)
- Tags
- If `article.source_url`: "Read the original source ↗" link (target="_blank")

Metadata: `title: article.seo_title ?? article.title`, `description: article.summary ?? ""`

Add JSON-LD Article schema:
```ts
<script type="application/ld+json">{JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": article.title,
  "description": article.summary,
  "datePublished": article.published_at,
  "dateModified": article.last_verified_at ?? article.updated_at,
  "publisher": { "@type": "Organization", "name": "Udyam Veda", "url": "https://udyamveda.in" }
})}</script>
```

- [ ] **Step 4: Build check**

```bash
npm run typecheck && npm run build
```
Expected: clean.

- [ ] **Step 5: Commit**

```
feat: add article card and blogs pages
```

---

### Task 4: News pages

**Files:**
- Create: `src/app/[locale]/news/page.tsx`
- Create: `src/app/[locale]/news/[slug]/page.tsx`

**Interfaces:**
- Consumes: `getPublishedArticles('news')`, `getArticleBySlug(slug)` from Task 2
- Consumes: `<ArticleCard>` from Task 3

- [ ] **Step 1: Create `src/app/[locale]/news/page.tsx`**

Identical structure to `blogs/page.tsx` but:
- Calls `getPublishedArticles('news', page)`
- Uses `t("articles.newsEyebrow")`, `t("articles.newsTitle")`, `t("articles.newsSubtitle", { count: total })`
- Metadata uses `t("articles.newsMetaTitle")`, `t("articles.newsMetaDesc")`

- [ ] **Step 2: Create `src/app/[locale]/news/[slug]/page.tsx`**

Identical structure to `blogs/[slug]/page.tsx`.

Breadcrumb: `Home › News › {article.title}`

JSON-LD type: `"NewsArticle"` instead of `"Article"`.

- [ ] **Step 3: Build check**

```bash
npm run typecheck && npm run build
```
Expected: clean.

- [ ] **Step 4: Commit**

```
feat: add news listing and detail pages
```

---

### Task 5: Locale keys

**Files:**
- Modify: `messages/en.json`
- Modify: `messages/hi.json`, `messages/bn.json`, `messages/ta.json`, `messages/te.json`, `messages/mr.json`, `messages/gu.json`, `messages/kn.json`, `messages/ml.json`, `messages/pa.json`, `messages/or.json`, `messages/as.json`, `messages/mai.json`, `messages/kok.json`, `messages/ne.json`

**Interfaces:**
- Produces: all `articles.*` keys used in Tasks 3 and 4

- [ ] **Step 1: Add to `messages/en.json` under `"articles"` key**

```json
"articles": {
  "guidesEyebrow": "GUIDES & BLOGS",
  "guidesTitle": "The useful read for the work in front of you.",
  "guidesSubtitle": "{count} published guides",
  "guidesMetaTitle": "Guides & blogs | Udyam Veda",
  "guidesMetaDesc": "Plain-language business guides for founders and operators.",
  "newsEyebrow": "NEWS & UPDATES",
  "newsTitle": "Know what changed. Know what it means.",
  "newsSubtitle": "{count} updates",
  "newsMetaTitle": "News & updates | Udyam Veda",
  "newsMetaDesc": "Fresh policy and business updates with visible source context.",
  "noResults": "No articles published yet. Check back soon.",
  "readOriginal": "Read the original source ↗",
  "badgeGuide": "Guide",
  "badgeNews": "News",
  "breadcrumbGuides": "Guides",
  "breadcrumbNews": "News",
  "sourceChecked": "Source checked {date}",
  "published": "Published {date}"
}
```

- [ ] **Step 2: Copy identical values to all 15 locale files**

For each of the 15 locale files (hi, bn, ta, te, mr, gu, kn, ml, pa, or, as, mai, kok, ne): add the same `"articles"` block with the same English values. The translation pipeline will update them later.

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck
```
Expected: no missing-key errors from next-intl.

- [ ] **Step 4: Commit**

```
feat: add articles locale keys to all 15 locale files
```

---

### Task 6: Sync script + GitHub Actions

**Files:**
- Create: `scripts/sync-news.mjs`
- Create: `.github/workflows/sync-news.yml`

**Interfaces:**
- Consumes: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` from env
- Produces: draft articles in `articles` table (type='news', status='draft', generated_by='api')

- [ ] **Step 1: Install `fast-xml-parser` as devDependency**

```bash
npm install --save-dev fast-xml-parser
```

- [ ] **Step 2: Create `scripts/sync-news.mjs`**

Logic:
1. Fetch PIB RSS: `https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3`
2. Parse XML with `fast-xml-parser`
3. For each `<item>`: extract `title`, `description`, `link`, `pubDate`
4. Derive slug: `${date-prefix}-${slugify(title)}` where date-prefix = `pubDate` formatted as `YYYYMMDD` and slugify = lowercase, replace non-alphanumeric with `-`, max 80 chars
5. Build article row:
   ```js
   {
     slug, title,
     type: 'news',
     summary: description.slice(0, 500),
     body: description,
     source: 'Press Information Bureau',
     source_url: link,
     tags: ['PIB', 'Government'],
     published_at: new Date(pubDate).toISOString(),
     generated_by: 'api',
     status: 'draft'
   }
   ```
6. Upsert with `onConflict: 'slug', ignoreDuplicates: true` — never overwrite an existing article
7. Report: inserted count, skipped count

Flags: `--dry-run` (print rows, no DB write), `--limit N` (process first N items).

Guard: if `SUPABASE_SERVICE_ROLE_KEY` not set, exit with error message.

- [ ] **Step 3: Test dry run**

```bash
node scripts/sync-news.mjs --dry-run --limit 5
```
Expected: prints 5 article rows, no DB changes.

- [ ] **Step 4: Create `.github/workflows/sync-news.yml`**

```yaml
name: Sync news from PIB RSS
on:
  schedule:
    - cron: '0 4 * * 1'  # Monday 04:00 UTC
  workflow_dispatch:
    inputs:
      dry_run:
        description: 'Dry run (no DB writes)'
        type: boolean
        default: true
      limit:
        description: 'Max items to process'
        default: '50'
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: node scripts/sync-news.mjs ${{ github.event.inputs.dry_run == 'true' && '--dry-run' || '' }} --limit ${{ github.event.inputs.limit || '50' }}
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
```

- [ ] **Step 5: Final build check**

```bash
npm run typecheck && npm run build
```
Expected: clean.

- [ ] **Step 6: Commit**

```
feat: add PIB RSS sync script and GitHub Actions workflow
```
