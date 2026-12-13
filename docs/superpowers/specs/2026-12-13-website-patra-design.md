# Public website restyle: "Patra"

Date: 13 Dec 2026 · Owner approved direction C2 on the design canvas
(https://claude.ai/artifact/8j1PB7VWsinMYgR9kMXRCt, page "C2 · Patra, refined") and asked for it to be built.

## Why

The public website is what everyone sees while users wait on the waitlist, and the owner now runs marketing, SEO and AI visibility. The owner didn't like the current look (navy and orange cards, giant headlines, everything a card). They picked "Patra": a calm, paper-like reading site that reads like a well-made newspaper. Then they asked for three fixes: medium font sizes, real pictures and graphs instead of all text, and more highlight colour.

Success: a visitor landing from Google on a scheme page can see in a few seconds what the scheme gives, whether it fits them and what to do next. The page looks deliberate and trustworthy, not generic, and loads fast on a cheap phone.

## Goals

- One look across the public site: the masthead, menu line and footer, plus Patra colours and type, on every page that uses `SiteShell`.
- Rebuild three templates in the Patra layout: the home page, the scheme guide page (all 822 committed guides) and the resource or article page.
- A picture system with fixed slots per page type. Every slot is filled from data automatically or has a stated fallback.
- Highlights: a haldi marker, gold-underlined keywords, category colours and coloured section numbers.
- Keep every SEO property as it is: URLs, metadata, JSON-LD, headings in order, server-rendered text.

## Non-goals

- The signed-in dashboard, onboarding, admin and auth pages. These belong to the tech lead and stay unchanged.
- A Hindi version of the site. The mock-up's "हिन्दी में पढ़ें" link is left out until Hindi pages exist.
- Final illustrations. This build ships placeholder category drawings for an illustrator to replace.
- New content. Copy stays as it is today, except the home page, which is rewritten around real catalogue numbers.

## Anti-goals (would be a failure even if it "works")

- Invented numbers, statuses or dates on any page.
- A picture that implies a fact the data doesn't hold, such as a money chart built by guessing amounts out of prose.
- Using green, amber, grey, red or indigo for decoration. Those five colours keep one meaning each: go, one step needed, not now, act soon, click this.
- AI-generated stock imagery.
- A slower site: no new client-side JavaScript for the restyle, and fonts self-hosted through `next/font`.

## Constraints

- Next.js 16.2 App Router. Pages are server components, and scheme pages are ISR-cached for an hour (`revalidate = 3600`).
- The waitlist replaces "Open the app" and "Check what you qualify for" as the main call to action (`WaitlistLink`, uncommitted marketing work on this branch). Patra keeps that.
- `globals.css` holds about 170 hand-written `vv-*` rules used by every public page. A full rewrite of all of them is out of scope.
- Fonts come through `next/font/google`, so visitors' browsers make no requests to Google.

## Approaches considered

1. **Change colours and fonts only.** Swap the `vv-*` colour and font tokens and leave the layout alone. It's quick, but the pages stay card-based, so it isn't Patra, and pictures and highlights don't fit in. Rejected.
2. **Rebuild the shell and the three main templates in Patra, and re-skin the rest (chosen).** The new masthead, menu and footer, plus Patra colours and type, reach every public page. The home, scheme guide and article pages get the full Patra layout with pictures and highlights. Collection, category, state, legal and catalogue-record pages keep their structure but pick up the new colours, type and medium sizes through token and override CSS. They can be rebuilt one at a time later.
3. **Rebuild every public page.** Most consistent, but about 20 page types is several times the work, and most of them are thin lists today. Better done page by page after the owner sees approach 2 live.

Approach 2 is my call; the owner handed over the how.

## Design

### Type (medium scale)

- Headlines and reading text: Source Serif 4. Menus, labels and buttons: IBM Plex Sans. Hindi words: Noto Serif Devanagari.
- Home headline 40 px; scheme and article title 36 px; section heading 22–24 px; card headline 18–25 px; intro line 18 px; reading text 17 px with line height 1.65; menu, labels and dates 13.5–15 px.
- On phones, titles scale down to about 28–30 px. Reading text stays 17 px.

### Colour

- Paper `#FBF8F1` (page), ink `#1D1B17` (text and rules), muted `#5E5848`, hairline `#DDD6C8`, panel `#F1EBDD`.
- Neel `#2B3A8F` for links and buttons only ("click this").
- Meaning colours, used only for status: green `#2E7D46`, amber `#C98500` (text `#7A4B00`), grey `#8A8577`, red `#B3261E`.
- Category colours, five earthy hues shared across nine categories: river `#2D6F94` (technology, registration), terracotta `#A8432A` (loans, incubation), plum `#74406A` (subsidies, grants), earth `#8A5A3C` (market access, tax), peacock `#1F6E73` (skills). Each has a light tint. A category colour appears on its kicker label, tags, top rule, section-number chips and charts.

### Highlights

- **Haldi marker** (`#F7D774` band behind the lower half of the text): for the one phrase or amount that matters most, at most two per section. Never used as a label or status.
- **Keyword**: bold text with a gold underline (`#D9A93A`).
- **Numbered section headings**: the number sits in a small chip of the page's category colour.
- Markers are explicit in the markup (a `Mark` component). The text is never scanned automatically for phrases to highlight.

### Layout

- **Shell.** A thin top strip (date, real counts, waitlist link), a masthead (logo and search box), and the menu on one line between a heavy rule above and a thin rule below. The footer keeps today's links. The wordmark becomes the 3B Khet horizontal logo from `brand/udyamveda-logo`.
- **Home.** The hero has the headline, the intro line, the waitlist button and a "browse all guides" link, three quick links styled in category colours, and the state tile map. Below that come: by category (nine drawings with counts), featured guides (the lead guide with its chart, three more with drawings), guides and blogs (cover-photo slot or a drawing on its category colour), "How we check", and the footer.
- **Scheme guide.** Breadcrumb; header (category drawing and kicker, title, summary with keywords, any status notice); an "At a glance" table built from `keyFacts`; and the button to the official source. The numbered sections are:
  1. Is this for you? (green "fit" panel, grey "not for you" panel)
  2. What you get (benefit table, plus a chart if the guide has one, plus the worked example)
  3. Who can apply, and common traps
  4. How to apply (steps diagram, the step details, the documents checklist)
  5. Fees, timeline and windows
  6. After applying
  7. Common questions
  8. Compare with, and related schemes

  The side column has "Where it applies" (mini map), official sources, the evidence and dates, and a waitlist note. Every current section and notice stays (the verification-due and term-ended notices, the self-check, the cautions); they are reordered and restyled, never dropped.
- **Article** (`/resources/[slug]`). A single 760 px reading column: kicker, title, intro, byline row (audience, updated date, source), the picture slot, the body with a drop cap, the bullet list as a numbered list, the official-source box, tags, then "Keep reading".

### Pictures: slots and rules

| Page | Picture | Made from | Fallback |
|---|---|---|---|
| Home | State tile map | Guide counts per `scopeLabel` from `ALL_GUIDES` | State with none: dashed "none yet" square |
| Home, lists, scheme header | Category drawing | Fixed set of 9 SVGs chosen by `categoryKey` | Always present |
| Scheme | Steps diagram | `steps` (all 822 guides) | Numbered list on narrow screens |
| Scheme | "Where it applies" map | `scopeSlug`: one state lit, or all lit for India | Always present |
| Scheme | Money chart | A new optional `chart` field on the guide (caption, unit, bars), entered by an editor | No chart; the benefit table alone |
| Scheme | Documents checklist | `documentsTable` or `documents` | Always present |
| Article | Cover photo | A real photo with a credit, set per resource | Category drawing on its tint |

**Correction to the mock-up.** The canvas said the money chart is drawn from numbers in the benefit table. In the data, amounts are prose ("Up to ₹1.50 crore", "4–6% on incremental sales"), and parsing them would invent precision. So charts are an editor-entered field, checked by a unit test (each bar's value is a positive number, and the caption names the unit). This build fills it for iDEX only, from its worked example. The state map, steps diagram, category drawings and checklist are automatic for all 822 guides.

The state tile map is a grid with each square roughly where its state sits, not a true outline of India. It comes from one hand-placed table of state codes and grid positions, with a unit test that every `scopeLabel` in the catalogue has a square.

### Where the code goes

- `src/app/patra.css`: Patra tokens and classes (`pt-*`), plus overrides that re-skin the old `vv-*` pages. Imported in the root layout after `globals.css`.
- `src/components/marketing/patra/`: `category-art.tsx` (9 SVGs and the colour map), `state-tile-map.tsx`, `steps-diagram.tsx`, `bar-chart.tsx`, `mark.tsx` (Mark and Keyword), `numbered-heading.tsx`.
- `src/lib/marketing/patra.ts`: the category-to-colour map and the state grid table, kept as plain data so they can be tested.
- Fonts are set up in `src/app/layout.tsx` with `next/font/google` as CSS variables, used only under `.vv-site`, so the dashboard's Inter is untouched.
- `site-shell.tsx`, `src/app/page.tsx`, `enriched-guide-article.tsx` and `src/app/resources/[slug]/page.tsx` are rewritten. Other pages get no markup changes.

## Left to the builder

- Exact phone breakpoints and spacing within the stated scale.
- Which three guides sit beside the lead guide on the home page: from the six richest "pilot" guides, labelled "Featured guides", not "recent", because guides carry no publish date.
- Drawing details of the placeholder category art.

## Checks before handing back

- `npm run typecheck`, `npm run lint`, unit tests for the new data tables, and `npm run build`.
- Run locally and look at the home page, the iDEX guide, a state guide (Gujarat), a guide with a verification-due notice, an article, and one re-skinned list page, at desktop and phone widths.
- No push and no merge to `main` without the owner's yes. Pushing `main` deploys to production.
