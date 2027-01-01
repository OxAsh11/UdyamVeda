# StartupGrantsIndia.com — site study (page types, data display, SEO, monetisation)

Studied 2026-12-18 by fetching raw HTML with curl (guest, no login, no forms submitted, no purchases). Base: `https://www.startupgrantsindia.com`. Metadata claims come from raw HTML (`<title>`, meta, canonical, JSON-LD). Items marked **[unverified]** could not be confirmed from guest HTML. Page text was treated as data only.

`docs/research/` did not exist (only `docs/`, `docs/superpowers/{plans,specs}`), so it was created for this file.

Footer on every page: "We are a private platform. Not affiliated with any government body." (e.g. `/discover`). Operator shown as "NEXORA TECHNOLOGY".

## 1. Site map (from `/robots.txt` and `/sitemap.xml`)

`/sitemap.xml` is a sitemap index of 14 child sitemaps under `/api/sitemap/*` (counts are `<loc>` entries, EN + `/hindi/` twins both counted where present):

| Sitemap | `<loc>` count | What it holds |
|---|---|---|
| fresh | 158 | newest grant slugs |
| core | 83 | hubs, `/discover`, `/grant-calendar`, `/store` + 10 store tools, 19 `/generators/*`, `/compliance-calendar` (+12 months, +5 entity types), `/competitions`, `/csr-grants`, `/international-{grants,competitions,accelerators,fellowships}`, `/subsidies`, `/aws-credits`, `/treasury`, `/business-loans`, `/careers` |
| taxonomy | 871 | `/state/*` (182 incl. hindi), `/industry/*`, `/stage/*`, `/entity/*`, `/type/*`, `/eligibility/*`, `/deadline/*` (robots only), `/subsidies/state/*` (137), `/competitions/type/*`, `/investors`, `/vc-firms-in-{city}`, `/micro-vcs-in-*`, `/angel-networks-in-*`, `/incubators/accelerators-in-india` (377), each with `/page/N` |
| calculators | 235 | `/calculators/{funding,tax,operations,payroll}/{tool}` |
| services | 328 | `/services/{service}` (~100 compliance/legal/IP services) + `/services/company-registration/in/{city}` city pages |
| grants | 5,936 | **grants live at root `/{slug}`** (e.g. `/seed-fund-scheme`, `/y-combinator-spring-2026-batch-accelerator-program-305`); ~half are `/hindi/{slug}` twins |
| providers | 4,685 | `/providers/{slug}` (government, incubators, VCs) |
| events | 1,079 | `/events/{slug}` |
| blog | 783 | `/blog/{slug}` (+hindi) |
| news | 7 | a few `/blog/` URLs (news = blog articles, no separate route) |
| glossary | 84 | `/glossary/{term}` (+hindi) |
| schemes | 80 | `/schemes/{slug}` umbrella schemes (+hindi) |
| careers | 3 | `/careers/{slug}` |
| perks | 644 | `/perks/{slug}` |

robots.txt (`/robots.txt`): `Allow: /`, `Disallow: /api/` except `/api/sitemap`, blocks `?_rsc=`, and blocks query-string variants on taxonomy hubs, `/subsidies/*?`, `/perks?`, `/schemes?`. Comments say this stops crawl waste (~30% of Googlebot requests) and that `/?page=`, `/blog?page=`, `/events?page=` are **self-canonical** (verified: `/?page=2` canonical = `/?page=2`; `/events?page=2` and `/blog?page=2` likewise). `/perks?page=2` canonicalises to `/perks`, and `/discover?stage=idea&state=maharashtra` canonicalises to `/discover`. Many AI crawler UAs are listed with the same rules; a few scrapers are fully disallowed.

Not fetchable as public pages: `/pricing`, `/premium`, `/go-premium`, `/login`, `/signup`, `/experts`, `/partners` all returned **404**. Login, signup and Premium are modals/overlays triggered from nav ("Sign Up / Login Free", "Go Premium", "Experts") **[unverified: modal content not rendered in raw HTML]**. `/workspace` returns 200 but is the logged-in app (not studied). `/refund-policy` exists.

## 2. Global shell (all pages)

- Header: Discover, Workspace (badge "New"), Store, Perks, Webinars, "Sign Up / Login Free", "Go Premium", "Experts". Discover dropdown: Government Grants, Corporate CSR Grants, International Grants, Subsidies, Incentives, Loan, Competitions, Exclusive Perks, Other. Guest drawer: Profile, Grant Tracker, Grant Webinars, Workspace, AI Grant Finder, AI Prefill Application Form, AI Create Pitch Deck.
- Top announcement strip: "Can Your Startup Win Grants? (webinar) Register" on every page.
- Sticky mobile bottom bar: Discover / Workspace / Store / Perks / Webinars (text appears twice in DOM; `/discover`).
- Footer: Explore (Grant Calendar, Government Schemes, Startup Events, Webinars, Blog, Perks, AWS Credits), Store tools, Calculators, Glossary, Careers, Partners, Advertise With Us, Submit a Program, Submit a Software Deal, API for Developers, Sell Your Business, Legal (Privacy, Terms, Refund), Investors directory links, "Upcoming Webinars" list, English / हिन्दी language switch.
- Head on every page: `<meta viewport width=device-width, initial-scale=1>`, `theme-color #0B64F4`, `rel=manifest /manifest.webmanifest`, `apple-touch-icon /logo.png`; Organization + WebSite JSON-LD on every page.
- Hreflang: `en-IN`, `hi-IN` (`/hindi/...`), `x-default` on core pages (home, `/discover`, `/grant-calendar`, `/store`). **Hub pages like `/competitions`, `/csr-grants`, `/subsidies`, `/state/*` had no hreflang in raw HTML.**
- PWA: manifest at `/manifest.webmanifest` (display `standalone`, orientation `portrait`, `start_url /`, scope `/`, categories business/finance/productivity, 192/512 + maskable icons, `lang en-IN`). `/sw.js` returns 200 (service worker behaviour **[unverified]**). No `apple-mobile-web-app-*` meta found.

## 3. Page types

### 3.1 Home `/`
- Title: "Startup Grants & Funding for Indian Founders 2026 | Startup Grants India"; meta: "Browse 7,000+ programmes filtered by sector, stage, and eligibility". Canonical bare domain; OG + `twitter:summary_large_image`.
- JSON-LD: Organization, WebSite, BreadcrumbList, FAQPage, ItemList.
- Layout: H1 "Startup Grants for Indian Founders" → search input + quick-filter chips (Closing This Month, Government Grants, For Women Founders, DPIIT-Recognised, For Student Founders, Equity-Free, Pan-India, Large Grants ₹25L+, Funds Disbursed in 30 Days, Eligibility Check, Low-Competition Grants) → carousel of 10 Workspace AI tools → filter sidebar + card list → "free preview" wall → "Won a grant? Get paid to help founders" → "About" → FAQ.
- `/?page=N` is crawlable and self-canonical, but the guest only gets 20 cards (see 3.2).

### 3.2 Discover `/discover` (same listing engine as home)
- H1 "Startup Funding Programs in India"; "Showing 8823 + programs for Indian startups".
- Filters (left panel, "Key Filters" + groups): Stage, Program Type, Funding Type, Deadline, Industry, Country, State, Founder Type, Registrations, Entity Type. Toggle "Remove Ineligible"; sort "Fit Score" / "Closing Soonest".
- Filter state: `/discover?stage=idea&state=maharashtra` returns 200 but canonical points to `/discover`, so filters are not indexable pages. Whether filters write to the URL in the browser **[unverified: client-rendered]**. Indexable filtered views instead exist as static taxonomy routes (3.3).
- **Card fields (list):** title; optional "under {umbrella scheme}"; "by {provider}" (+ country); Eligibility chips; Fund Type; Support Type; deadline ("Closes 19 Dec · 1d" — absolute date plus days left); 2–3-line Program Description; "Funding & Benefits: Up to ₹2.37Cr" with hint line; "Your fit for this program — Locked / Sign up to see how well you fit"; one rotating CTA per card ("Apply using AI", "Prefill your Application", "Apply via Experts"); an inline sponsored strip ("Business Phone on 15% OFF").
- **Gate:** after 20 cards: "That's your free preview of 20 programs. Sign up free to keep browsing and save the grants that fit your startup." with 3 benefit bullets (keep browsing, save grants, matches, deadline reminders). No visible pagination for guests; SEO `?page=` only on home.
- Empty state: **[unverified]**.

### 3.3 Taxonomy hubs (state / industry / stage / entity / type / eligibility)
URLs: `/state/maharashtra`, `/industry/fintech-financial`, `/stage/idea`, `/entity/llp`, `/type/grant`, `/eligibility/dpiit`.
- Title pattern "Startup Grants & Funding in {Maharashtra} 2026"; descriptive meta with local detail (e.g. names MSInS, SINE); JSON-LD CollectionPage + ItemList + BreadcrumbList. Same filter sidebar + 20-card preview + gate as `/discover`. H2s link sideways: "Grants in Maharashtra by industry", "Subsidies in Maharashtra".
- Subsidies variant `/subsidies/state/rajasthan`: meta "118 subsidies run by Rajasthan … plus national schemes you can claim from Rajasthan"; sections: Subsidies available, by sector, "How state subsidies work", "Who runs them", "Keep exploring", FAQ (FAQPage JSON-LD). Count in the meta is dynamic.
- Hubs `/competitions`, `/csr-grants`, `/international-grants`, `/subsidies`: same listing, pre-filtered, with a category-specific H1/title ("Corporate CSR Grants for Indian Startups"). `/csr-grants` showed only 3 unique cards. Subsidies page adds "Subsidies by state" and "by sector" link grids.
- `/competitions/type/hackathon`: title "159 Upcoming Hackathons in India 2026", meta "Updated December 2026"; card-per-H2 layout; filters city/prize/deadline.

### 3.4 Grant detail `/{slug}` (e.g. `/seed-fund-scheme`)
- Title: "Seed Fund Scheme - Kerala Startup Mission (2026): Up to ₹15L"; description is outcome-first ("Applications open year-round, funding up to ₹15L"). Rolling grant title: "Y Combinator Accelerator (2026): Rolling Applications". Slugs: readable, sometimes with numeric suffix (`-305`, `-350`) for uniqueness.
- JSON-LD: BreadcrumbList, WebPage (with `datePublished` 2026-06-06 and `dateModified` 2026-11-26), **MonetaryGrant** (name, funder, identifier=slug, image = per-grant `/{slug}/opengraph-image` 1200×630), FAQPage.
- Layout (order): hero (amount badge, title, one-line summary) → **soft gate banner** "Sign up to read this grant … Resets in 06:11:49" (daily quota for guests; the full text is nonetheless present in the HTML for SEO) → sticky in-page nav (About, Eligibility, Providers, Funding, Timelines, How to apply, FAQs) → status strip "Active · Up to ₹15L · Rolling Applications · No equity taken" + "Check eligibility", Bookmark, Share on WhatsApp, "Make it preferred on Google", text-size control → **Quick Answer** box (Funding amount, Funding type, Provider, Application deadline, Location, Registrations needed) → About → Eligibility (locked for guests: "Sign up to see eligibility") → Grant providers card (name, city/state, blurb, "Learn more" to `/providers/…`) → Benefits & Funding (Amount, Fund type, Equity-free, Repayment, What You Get, Disbursement) → Timelines & Process (Applications, Selection Process) → How to apply (4 steps; step 3 "Apply on Official Site" = official link) → "Won a grant?" winner-call promo → FAQ (5 Qs) → **Sources** → Webinars → Startup Software Credits (perks cross-sell).
- Sources: a single generic line "Data on this page is compiled from official program and provider references" plus the provider link. **No visible per-field source URL or "last verified" date**; freshness exists only as JSON-LD `dateModified`.
- Heading label adapts to type ("About this loan"). Sticky bottom bar: "Funding upto ₹15L · Rolling · Apply using AI".

### 3.5 Provider detail `/providers/{slug}`
- Titles are question-led SEO: "DPIIT — Full Form & How to Apply", "Alchemist Accelerator — How to Apply". Meta includes live count: "5 programmes open now".
- JSON-LD: WebPage, BreadcrumbList, GovernmentOrganization (or Organization), FAQPage.
- Layout: breadcrumb → identity (type badge, parent ministry, city, "Est. 1995", blurb, "10 Programs", Official website/LinkedIn/Twitter) → **"at a glance" fact table** (Full name, Part of, Established, Address, Programmes "14 standing · 5 open calls", Stages supported, Fees "Free — all 2 programmes that state a fee policy", Official website, Email) → "Open now / Past" program cards (same card as 3.2, still with locked fit) → "Which programme fits you" → Track record → Support services → How to apply → How to reach the team → About → FAQ. 29 H2s on DPIIT. Longer editorial copy than grant pages.
- `/providers` list: filters Organization type (Incubator, Accelerator, Government, Academic, VC/Investor, Corporate), Stage focus, Country; links out to investor directories.

### 3.6 Scheme (umbrella) `/schemes`, `/schemes/{slug}`
- List: "69 schemes · Page 1 of 3"; filters Type (Private / State Govt / Central Govt) and Status (Active / Discontinued / On Hold); rows: name, one-liner, type badge, status badge, "N programs". Query pages are disallowed in robots, so pagination is not indexed.
- Detail `/schemes/haryana-startup-policy-2022`: back link "All Schemes" → name, "State Govt · Active · 6 programs" → description → "Editions of this scheme can ask for DPIIT recognition, trademark registration" (aggregated registrations) → "Active Programs (6)" cards. Past programs not seen on the page **[unverified]**. JSON-LD: WebPage + BreadcrumbList only.
- This is the direct analogue of UdyamVeda's `scheme` → child cohorts/editions.

### 3.7 Perks `/perks`, `/perks/{slug}`
- List: category chips (AI & LLM, Cloud, Database, Dev Tools, Payments, SaaS, Security, With Mentorship, Rolling) + filter groups Credit Type (API/Cloud/Compute-GPU/Mixed Bundle/SaaS/Tooling credits), Provider, Perks Included.
- Detail `/perks/render-for-startups`: title "Render Cloud Credits — up to ₹95L"; JSON-LD Product + FAQPage. Shows value line with INR conversions ("~₹48K; ~₹2.4L–~₹95L through an accelerator or VC partner"), validity "12 months", "Rolling applications", CTA "Access Perk", partial About then **"Go Premium to Read Full Overview"** paywall, then "What Render is", feature blocks, related events strip ("Upcoming Events").

### 3.8 Events `/events`, `/events/{slug}`, `/events/category/webinar`
- List: title "Startup Events in India 2026 — Conferences, Webinars & Networking"; "663 events found"; **filters (When, Category: conference/meetup/webinar/workshop, Location, Price) are all shown but locked: "Subscribe to filter by … Subscribe to Unlock"**. Client-rendered ("Loading filters… Loading events…"). `?page=N` is self-canonical. Cards: date block (DEC 18), category, title, blurb, organiser, date; icons for location/time/fee; "Featured" tag. "Submit an event" CTA. Own webinars pinned at top with ₹99 price.
- Detail `/events/cdc-townhall-2026`: title "CDC TownHall - 2026: Chennai, 20 Dec" (name + city + date); JSON-LD **Event** (name, startDate, endDate, eventStatus, eventAttendanceMode, location, image, organizer, offers). Page: date badge, category, organiser, tags, time, city, Price (Free), "Register Free" CTA, About. Meta description contains raw `<br>` markup (`Event Overview<br>…`) — a data-hygiene bug; same leak in listing blurbs ("Event Overview&lt;br&gt;").

### 3.9 Webinars `/webinars` (previously studied; not redone)
See the coordinator's earlier notes. Additional context from this crawl: webinars are Event records (`/events/{slug}`), cross-promoted in the top strip, footer "Upcoming Webinars" (6 dated sessions, Tuesdays 10:30 am IST), grant-detail "Live webinar … Reserve a seat", and the guest drawer ("Grant Webinars").

### 3.10 Grant Calendar `/grant-calendar`
- Title "Startup Grant Calendar (2026) — Deadlines Closing This Week in India"; JSON-LD CollectionPage, ItemList, FAQPage, BreadcrumbList.
- Features: 7-day agenda grouped by Today / Tomorrow / weekday date, each with "N programs"; toggles Eligible / Bookmarked / Active; type-chips (Grant, Fellowship, Equity, Competition, Support) with "Remove X" pills; Refine (type, amount, sector, stage); "Month view"; "add any deadline to your Google Calendar"; ~1,000 words of explainer ("How grant and cohort deadlines work in India", "Why founders miss deadlines"), FAQ, "Grants closing soon", perks cross-sell.

### 3.11 Blog / news `/blog`, `/blog/{slug}`
- List: H1 "Grants, funding & growth, decoded."; "528 articles total"; rows: category · date · read time ("Policy · 17 December 2026 · 5 min read"), title, summary, author "Startup Grants India Experts"; auto-generated roundup cards show data ("10 grants · ₹31.7 crore available"). Categories seen: Policy, Grants, Events, Guides. `?page=N` self-canonical. News and guides share one route/table; `/api/sitemap/news` just lists 7 blog URLs.
- Detail: JSON-LD **NewsArticle** (headline, image, datePublished, dateModified, author, articleSection, keywords). Layout: back link, category, H1, dek, author, date, read time, keywords → body with inline glossary-term tooltips (e.g. "VC", "equity") → contextual product CTA mid-article ("Build a pitch deck for this grant") → explicit provenance paragraph ("A note on where the terms come from: … notified on 31 August 2026, as reported by ANI…") → "The sources we reviewed do not give:" list of unknowns → "Sources:" line → author bio ("verifying eligibility, deadlines and funding amounts against primary sources") → Related Articles.

### 3.12 Glossary `/glossary/{term}`
- Title "SISFS — Glossary of Startup Funding Terms"; JSON-LD DefinedTerm + FAQPage + BreadcrumbList. Layout: breadcrumb (Home › Glossary › term), category tag ("Government Schemes & Bodies"), "In short" definition, "How It Works", more sections (9 H2), terms auto-link to other glossary entries.

### 3.13 Calculators `/calculators/{group}/{tool}`
- `/calculators/funding/runway`: title "Startup Runway Calculator (2026) — Burn Rate & Months of Cash"; JSON-LD SoftwareApplication, FAQPage, BreadcrumbList, HowTo. Layout: H1, intro, calculator inputs (instant result, "no sign-up"), disclaimer "Estimates only — not financial, tax or legal advice. Figures vary by state, capital and individual circumstances.", "How to use" 4 steps, explainers, FAQ.

### 3.14 Generators `/generators/{doc}` (19 docs: NDA, offer letter, ESOP grant letter …)
- `/generators/nda`: title "NDA Format India: Free Mutual & One-Way NDA Template"; "download as Word or PDF — no sign-up"; JSON-LD SoftwareApplication, FAQPage, HowTo. Free tool for acquisition traffic.

### 3.15 Compliance calendar `/compliance-calendar`, `/{month}`, `/entity/{type}`
- "Compliance due dates in January 2027": GST, TDS, income tax, ROC, payroll with "the governing provision cited for each". JSON-LD WebPage + FAQPage.

### 3.16 Services `/services`, `/services/{service}`, `/services/company-registration/in/{city}`
- ~100 service pages plus city-pages. `/services/startup-india-registration`: title "DPIIT Recognition: Eligibility, Documents & How to Apply", explicit "Free from the government" honesty; JSON-LD Service + HowTo + FAQPage. Lead capture / pricing form **[unverified]**.

### 3.17 Investors and incubators `/investors`, `/vc-firms-in-{city}`, `/micro-vcs-in-*`, `/angel-networks-in-*`, `/incubators/accelerators-in-india`
- Directory pages with `/page/N` path pagination (indexable). `/investors`: title "VC Firms, Micro VCs and Angel Networks in India"; sections "What the list looks like today", "How to pick investors that fit", "How to approach an investor", "Red flags to watch for", "What we check on each profile", FAQ, browse by state/city/stage/sector. Accelerator hub: "692 Accelerator Programs in India" dynamic count in title and meta, plus "The numbers on this page" and "What to ask before you join".

### 3.18 Store `/store`, `/store/{tool}`
- 10 AI tools ("Included with Premium"): AI Grant Finder, Prefill application draft, Create my Pitch Deck, Startup Review, Grant-Winning Angles, Pitch Deck Review, Grant Application Form Review, Convert my deck into a template, Speaker Notes, Financial Projections. Category tabs: All / Find grants / Position & draft / Review & score / Pitch deck / Register & apply. Each tool card names its output ("Ranked by fit", "Downloadable PDF", "Instant PDF"). Tool page `/store/ai-grant-finder`: "Give us your website. Our AI … tells you which ones you're eligible for". Premium pricing numbers not found in guest HTML **[unverified]**.

### 3.19 Partner/lead pages: `/business-loans`, `/aws-credits`, `/treasury`
- Landing-page template: H1 outcome, trust bullets, "Check My Eligibility" CTA, calculator/sliders (AWS), "How it works", FAQ; JSON-LD WebPage + FAQPage + HowTo.
- Disclosure patterns: loans — "Your details go to our lending partner, which matches you with a lender", "With your consent, we share your details", "Free · About a minute · No fee from us"; FAQ "Who provides the loan?" / "Does StartupGrantsIndia charge me anything?". AWS — "Partner-indicated $5K–$35K … at zero cost to you*", FAQ "Are the $35K AWS credits guaranteed?". Treasury — "SEBI-regulated mutual funds", "Your money never sits with an intermediary", FAQ on loss risk and what Startup Grants India does.
- These are the main monetisation (referral) pages; they sit outside the grant data model.

### 3.20 Careers `/careers/{slug}` — JobPosting JSON-LD; 3 roles. Low relevance.

### 3.21 Hindi `/hindi/…` — full URL-prefixed twin (`/hindi/`, `/hindi/discover`, `/hindi/{grant-slug}`, `/hindi/blog/{slug}`), `hreflang=hi-IN`; H1 translated ("भारतीय फाउंडर्स के लिए स्टार्टअप ग्रांट्स"). Only some grants are twinned (~5,936 grant `<loc>` ≈ 2,970 EN + hindi).

## 4. Cross-cutting findings

**Monetisation / lead capture (all verified from guest HTML):** (1) Freemium wall — 20-card preview, locked "fit score", locked eligibility, daily grant-read quota with countdown, locked events filters, perks "Go Premium to Read Full Overview"; (2) Premium AI Workspace tools (10 tools) upsold on every card via rotating CTAs; (3) ₹99 / ₹357-bundle webinars + 1:1 expert call; (4) "Won a grant? Get paid to help founders" — two-sided marketplace to recruit grant winners; (5) partner referrals (loans, AWS credits, treasury, business-phone 15% off strip on cards); (6) paid listings ("Advertise With Us", "Submit a Program", "Submit a Software Deal", "Submit an event" via mailto links); (7) services/company-registration pages; (8) "API for Developers", "Sell Your Business" footer links.

**Trust / disclaimer patterns:** site-wide "private platform. Not affiliated with any government body"; calculator "Estimates only — not … advice"; honest statements ("Free from the government", "CGSS is not a grant", "repay it"); fee/partner disclosure on referral pages; editorial provenance paragraphs and "sources we reviewed do not give" on articles; "partner-indicated" and "*" qualifiers on credit amounts.

**SEO engineering:** dynamic counts in titles/meta ("692 Accelerator Programs", "159 Upcoming Hackathons", "118 subsidies … Rajasthan"); year in titles; question/intent titles ("How to Apply"); per-type JSON-LD (MonetaryGrant, Event, NewsArticle, DefinedTerm, Product, SoftwareApplication, JobPosting, GovernmentOrganization, FAQPage, HowTo); per-grant OG image; self-canonical on page-N for home/events/blog only, bare-path canonical for filter variants; robots blocks query variants; sitemap split by entity with `lastmod`; `/hindi/` twins with hreflang.

**Freshness:** `dateModified` in JSON-LD, "Updated December 2026" in meta of some hubs, absolute dates on blog; deadline cards show date + "Nd" countdown. No visible "last verified" per grant.

**Mobile/PWA:** viewport, theme-color, standalone manifest with maskable icon, service worker file present, bottom tab bar, "Share on WhatsApp", text-size control. Layout testing at small widths **[unverified: no browser run]**.

**Weaknesses observed (avoid):** raw `<br>` leaking into event meta/blurbs; filters in `/discover` URL canonicalised away (not shareable/indexable); heavy ~0.9 MB HTML per listing; duplicate DOM for mobile/desktop CTAs; hub pages missing hreflang; no per-field source link / last-verified; a small `/csr-grants` list with a 20-card gate pattern.

## 5. What UdyamVeda should borrow / avoid

Small-diff, no code changes made. Mapped to AGENTS.md vocabulary.

**Borrow**
1. **Quick Answer block on `schemes/[slug]`** — a fixed 6-row table at the top: benefit_type + amount, authority, status, deadline ("Rolling" when null), coverage, required registrations. Pure presentation of fields already in `public.schemes`.
2. **Deadline chip "Closes 19 Dec · 1d"** on scheme cards: absolute date + days left; keep status pill (active/upcoming/closed).
3. **Source and freshness footer on scheme detail** — one step better than theirs: show `last_verified` date + official link + source link per scheme (their page has only a generic sentence). Also emit `dateModified` in JSON-LD from the same column.
4. **JSON-LD per page type**: `MonetaryGrant` (name, funder = authority, identifier = slug) + `BreadcrumbList` + `FAQPage` on schemes; `NewsArticle` for `articles` type=news, `Article` for type=guide; `DefinedTerm` only if a glossary is added.
5. **SEO URL policy**: self-canonical for `?page=N` on the main listing only; every other filter combination canonicalises to the bare path (their robots comments show this stopped crawl waste). Keep `q,category,status,coverage,benefit_type,authority,page` in the URL for users (AGENTS rule) but set `canonical` accordingly in `generateMetadata`.
6. **Static taxonomy routes** for high-value filters (`/coverage/{state}`, `/category/{x}`) with dynamic counts in title/meta ("118 schemes in Rajasthan"), title + meta from live data; one route family beats unlinked query URLs for SEO.
7. **Umbrella-scheme page** (their `/schemes/{slug}` → "Active Programs (6)"): maps to scheme → editions; list active first, closed below, with "Editions can ask for {registrations}" rollup.
8. **Authority page** (their `/providers/{slug}`): at-a-glance table (full name, parent ministry, address, email, official site, "N active schemes") + scheme cards. Reuse the scheme card.
9. **Articles**: list rows "Category · date · read time", `NewsArticle`/`Article` JSON-LD, a provenance paragraph ("where the terms come from") and a "what the sources do not say" list, Related articles. Both `news` and `guide` live in one `articles` table; they share one route in their site too (their `/api/sitemap/news` is just blog URLs), so one `/articles` listing with a type tab fits.
10. **Deadline calendar page** (`/calendar`): 7-day agenda grouped Today / Tomorrow / date, chips by benefit_type, month view, "Add to Google Calendar". Pure query on `status=active` + deadline.
11. **Trust copy**: global "Not affiliated with any government body" line (UdyamVeda is source-linked, same stance) and "Estimates only — not advice" on any calculator.
12. **Mobile**: bottom tab bar (Schemes, Calendar, Saved, Guides), `manifest` display standalone + maskable icon (UdyamVeda already has `src/app/manifest.ts`; verify a maskable icon and `orientation`), WhatsApp share button on scheme detail (high-reach channel in India), text-size control (cheap accessibility win).
13. **Result-count in hero** ("Showing 8,823+ programs") and quick-filter chips mapped to URL-state params (e.g. "Closing this month" → `status=active&…`) so chips are shareable.
14. **Hindi route**: they use `/hindi/` prefix with hreflang; UdyamVeda already uses next-intl locales — add `alternates.languages` per page, and only emit locales that actually exist.

**Avoid**
- The 20-item guest preview wall, locked eligibility and daily quota timer — hostile to a source-linked public information service and conflicts with sharing URL-state filters; if gating is ever needed, gate saving/tracking, not reading scheme facts.
- Locked filters on lists ("Subscribe to Unlock"): keep all filters free.
- Canonicalising filters away *and* hiding the state — keep shareable URL state (their `/discover` loses it).
- Per-card rotating upsell CTAs and a sponsored strip inside the scheme list; per AGENTS.md primary CTA is `dashboard-primary-button` (Apply/Track/Save) only.
- Referral/"partner lender" pages and paid-for-listing mixed with scheme data — if ever added, keep outside the `schemes` table and label clearly.
- Their data hygiene issues (`<br>` in meta descriptions) — strip HTML before building `description`.
- ~1 MB HTML per listing and duplicated mobile/desktop DOM — keep server-rendered lists lean (page size ≤ 20–24) for the mobile-first/PWA goal.
- Copying their numbers or content: all facts there are theirs; UdyamVeda must keep sourcing from its own `schemes` database with official links.

**Priority (smallest diff first):** (3) source/last-verified footer; (1) Quick Answer table; (5) canonical policy; (4) JSON-LD; (2) deadline chip; (12) WhatsApp share + manifest check; then (7)/(8)/(10) as new routes.

## 6. Coverage and gaps
Fetched and inspected: sitemap index + 13 child sitemaps, robots.txt, manifest, home (+`?page=2`), `/discover` (+ filter-query variant), 6 taxonomy hub types, subsidies hub and state subsidy page, competitions hub and type page, csr/international hubs, 3 grant details, 2 perk details, 2 provider details, provider/scheme/perk/event/blog/glossary/calculator/service/investor/incubator lists, scheme detail, glossary detail, event detail (+ category page), blog detail, calendar, store + 1 tool, calculator, generator, compliance-calendar month, loans/AWS/treasury pages, careers, Hindi home.
Could not fetch or not verified: `/pricing`, `/premium`, `/login`, `/signup`, `/experts`, `/partners` (404); `/workspace` (auth app); Premium pricing and signup modal content; client-side URL behaviour of filters and pagination for guests; service worker behaviour; mobile rendering; empty states; exact grant-card count after sign-in.
