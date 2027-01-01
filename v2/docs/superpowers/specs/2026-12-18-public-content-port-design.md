# Port public-site content from UdyamVeda into UdyamVedaNewSite

Date: 2026-12-18 · Status: DRAFT, awaiting owner approval · Planning only, nothing built.

## Intent and why

udyamveda.in (repo `C:\git_projects\UdyamVeda`, `origin/main` @ `418e687`) is the public face. UdyamVedaNewSite already has the app (dashboard, auth, onboarding, i18n in 23 locales) but its `/` is a bare scheme explorer and it lacks several public pages. The owner wants **all public content and pages** from the old repo in the New Site, rendered in the **New Site's existing design system** (`docs/design-system.md`, `src/app/theme.css`, last changed 2026-12-17, commit `c23909b`).

## Access model (owner clarification, 2026-12-18)

- **Logged-out visitors** see all the public content ported here: landing, schemes, guides, news, insights, sectors, states, categories, government, methodology, about, legal, `/start` quiz.
- **The app** (`/dashboard/*`, `/onboarding/*`) requires login/signup. This already works: `src/proxy.ts` redirects session-less requests to `/[locale]/login?next=...`. No change to the gate.
- **Public header/footer become auth-aware** (change to `src/components/app-chrome.tsx`, which today always shows a "Dashboard" link): logged-out shows "Log in" and "Sign up" (primary = `dashboard-primary-button`); logged-in shows "Dashboard". Same on the landing hero and closing CTA.
- Any "save / track / apply" action on a public page sends a logged-out visitor to login/signup with `?next=` back to the same page (reuse `src/lib/auth/next-path.ts`).

## Goals

- A real landing page at `/[locale]` carrying the old landing's content: hero, quick-intent chips, "what do you run" sector picker, state map with per-state guide counts, category grid with counts, featured guides, "how we check" panel, closing CTA.
- Missing public routes added: `/insights`, `/sectors/[sector]`, `/disclaimer`.
- Content parity on existing public pages: `about`, `methodology`, `government`, `resources` (+`[slug]`), `blogs`, `news`, `privacy`, `terms`, `cookies`, `grievance`, `accessibility`, `categories`, `states`, `start`.
- Footer/header link set matches the old site's information architecture (Explore / Learn / Legal).

## Non-goals

- The old repo's founder app: dashboard, applications, concierge, document vault, admin, `api/*`, its 40+ catalog migrations.
- Patra look: `patra.css`, serif/paper fonts, category hues, haldi highlights. Not copied.
- Waitlist popup and Google Form (the New Site has a real signup flow).
- New or invented content. Scheme facts stay source-linked (AGENTS.md rule).

## Anti-goals (failure even if it "works")

- Any hardcoded hex, `bg-white`, `text-gray-*`, or a second design language.
- Hardcoded UI strings in JSX (must use `t()`), or translated scheme DB fields.
- Hardcoded counts ("822", "30 states"): numbers come from Supabase.
- Breaking URL-state filters/pagination (`q,category,status,coverage,benefit_type,authority,page`).
- Green primary CTAs on public pages (primary = `dashboard-primary-button`, indigo).

## Constraints

- Next.js App Router, `[locale]` routing, next-intl, Tailwind v4, Supabase server client for reads.
- Mobile-first, targets >= 44px, no horizontal overflow at 375px, light and dark verified.
- PWA manifest/metadata intact; SEO parity (metadata, canonical, JSON-LD Organization/WebSite, sitemap entries for new routes).
- Finish gate: `npm run lint && npm run typecheck && npm run test && npm run build`, plus Playwright checks at 375px and desktop in both themes.

## Approaches considered

1. **Port page by page, rebuilt with the New Site's tokens and classes (chosen by owner).** Consistent look, dark mode free, more work per page.
2. Copy Patra components and CSS, recolour. Faster, but brings a second design language; rejected.
3. Landing page only. Smallest, but misses "all the contents"; rejected.

## Decisions (owner's, as stated)

- Use the New Site's latest design system as-is; only bring content from the old repo.
- App pages are out of scope.

## My calls (flag if you disagree)

- Scheme explorer moves from `/` to `/schemes` (already exists there); filter params preserved. `/` becomes the landing page.
- Primary landing CTA is "Check what you qualify for" (`/start`), secondary "Sign up"; header shows Log in / Sign up when logged out. No waitlist.
- New copy goes into `messages/en.json`; other locales filled by `scripts/generate-translations.mjs`.
- Counts and per-state/category numbers computed from Supabase on the server, cached (ISR).
- State map and activity icons redrawn as small SVG components using `currentColor`/tokens (old Patra SVGs used only as geometry reference, Survey of India boundaries data reused).
- Static editorial pages (insights, sectors, resources index) take their data from the same source the old site uses; if that is the static `marketing/resources.ts`, it is ported as typed data, and anything fake-looking is flagged rather than shipped.

## Left to the builder

Component names/split, exact grid breakpoints, SVG simplification level, which old `vv-*` copy blocks merge into existing New Site pages vs replace them (decided per page by diffing old vs new text), test fixtures.
