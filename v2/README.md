# New app (served at `/v2`)

The new UdyamVeda app lives in this repo next to the original site. Nothing is shared at runtime: its own root layout and CSS, its own Supabase project, its own auth.

| Where | What |
|---|---|
| `src/app/(v2)/` | Root layout, styles, and every route, at the real path `/v2/[locale]/...` |
| `src/v2/` | Its code: `lib/`, `components/`, `i18n/`, `messages/`, `nav/` (`/v2`-aware `Link`, `redirect`, `useRouter`) |
| `src/v2/proxy.ts` | Locale negotiation and the dashboard/onboarding auth guard. Called from `src/proxy.ts` for every `/v2` request |
| `public/v2/` | Its static assets, served at `/v2/...` |
| `v2/` (this folder) | Its tests, scripts, data, Supabase migrations and docs |

The original site's routes moved into the `(site)` route group. URLs did not change.

## Rules
- Import the new app's code from `@/v2/...`, never `@/lib` or `@/components` (those are the original site's).
- Use `Link`/`redirect`/`useRouter` from `@/v2/i18n/navigation` or `@/v2/nav/*`, not `next/link` or `next/navigation` directly, so `/v2` is added.
- Supabase env vars carry a `V2` name: `NEXT_PUBLIC_V2_SUPABASE_URL`, `NEXT_PUBLIC_V2_SUPABASE_ANON_KEY`, `V2_SUPABASE_SERVICE_ROLE_KEY`.
- The new app's migrations in `v2/supabase/` apply to the new Supabase project, not the original one.

## Commands
- `npm run dev`, then open `/v2`
- `npm run test` (original site, vitest) and `npm run test:v2` (new app, node:test)
- Scripts in `v2/scripts/` expect to run with `v2/` as the working directory

## Switching the product to the new app
Set `NEW_APP_DEFAULT=true`. On the app host, `/dashboard`, `/login`, `/signup` and `/onboarding` then redirect to `/v2/en/...`. Unset it to go back.
