# AGENTS.md

## Commands
- `npm run dev` (dev server, e.g. `-- --port 3012`)
- `npm run lint && npm run typecheck && npm run test && npm run build` before finishing

## Project
- Next.js App Router + TypeScript + Supabase (SSR) + Tailwind v4. Source of truth for data: this project's configured Supabase `public.schemes` database.
- Key paths: `src/app/page.tsx` (listing+filters+pagination, URL params), `src/app/schemes/[slug]/page.tsx` (detail), `src/lib/schemes.ts` (queries), `src/lib/supabase/{server,client}.ts`, `supabase/migrations/`.

## Rules (always)
- Mobile-first and PWA-ready for every screen: responsive layouts (no horizontal overflow), touch targets >= 44px, readable font sizes, safe-area aware. Verify at small widths.
- PWA: keep `public/manifest.webmanifest` + icons + `src/app/manifest.ts` (or manifest route) valid; metadata includes theme-color/viewport; pages work as installable app shell.
- Preserve URL-state filters/pagination (`q,category,status,coverage,benefit_type,authority,page`); no client-only filter state that breaks sharing.
- Data is source-linked; never invent scheme facts. Show source/last-verified/official link.
- Supabase: use server client for reads; never expose service_role key to client. Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Keep simple (3-5 table model). Prefer small diffs; no unrelated refactors.


## Domain vocabulary
- **scheme**: a government welfare/subsidy/benefit program (not a DB schema)
- **beneficiary**: the eligible citizen (farmer, woman, student, entrepreneur) the scheme targets
- **authority**: the ministry or body administering the scheme (central govt / state govt)
- **coverage**: geographic or demographic eligibility scope of a scheme
- **benefit_type**: what is actually given — subsidy, loan, training, insurance, certificate, etc.
- **status**: lifecycle state of a scheme — active, upcoming, or closed
- **slug**: URL-safe identifier for a scheme, used in `schemes/[slug]` routes
- **locale**: a language code like `hi`, `bn`, `ta` — never translate scheme DB fields, only `messages/*.json` UI strings
- **t() / useTranslations**: next-intl call — every user-visible string must go through this, never hardcoded in JSX
- **articles**: Supabase table for both news (type='news') and guides (type='guide'); status='published' required to appear on site
- **service_role key**: Supabase admin key — NEVER in client code or committed to git; only in .env.local and GitHub Secrets

## UI theme rules

**Full design system: `docs/design-system.md` — read it before writing any UI.**

- Keep day and night mode changes inside this project.
- Put theme tokens and overrides in src/app/theme.css; keep the toggle in src/components/theme-toggle.tsx.
- Persist the selected theme with this project's unique storage key.
- Check contrast and responsive behavior in both themes.
- Never use `bg-white`, `text-gray-*`, or hardcoded hex where a CSS token or `dashboard-*` / `auth-*` class applies.
- Primary CTAs (Apply, Track, Save, Sign up on scheme/dashboard pages): use `dashboard-primary-button` class (indigo).
- Green (`--brand` / `--brand2`): scheme category badges, status pills, auth buttons only.

