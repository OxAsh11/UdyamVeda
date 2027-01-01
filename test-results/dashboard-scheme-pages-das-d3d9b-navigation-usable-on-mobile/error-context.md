# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard-scheme-pages.spec.ts >> dashboard scheme views keep the workspace navigation usable on mobile
- Location: tests\dashboard-scheme-pages.spec.ts:30:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Open dashboard menu' })

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - button "Switch to night mode" [ref=e4]
    - generic [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]: UdyamVeda
        - generic [ref=e16]: India's Business Lifecycle & Growth OS
      - heading "Welcome" [level=1] [ref=e17]
      - paragraph [ref=e18]: Sign in or create your account
      - tablist "Sign-in method" [ref=e19]:
        - tab "Mobile number" [selected] [ref=e20]
        - tab "Email" [ref=e21]
      - tabpanel "Mobile number" [ref=e22]:
        - generic [ref=e23]:
          - paragraph [ref=e24]: Mobile OTP sign-in is being set up
          - paragraph [ref=e25]: You will soon be able to sign in with a one-time code sent to your phone. For now, please use your email.
          - button "Continue with email" [ref=e26]
      - link "Forgot password?" [ref=e28] [cursor=pointer]:
        - /url: /v2/en/forgot-password?next=%2Fv2%2Fen%2Fdashboard%2Fstate-support
  - alert [ref=e29]
  - region [ref=e30]:
    - generic [ref=e31]:
      - paragraph [ref=e32]: We use essential cookies to keep you signed in. With your permission, we also use analytics cookies to understand which pages help founders most.
      - generic [ref=e33]:
        - button "Accept analytics" [ref=e34]
        - button "Essential only" [ref=e35]
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test";
  2   | 
  3   | test("dashboard shell provides modular scheme destinations and workspace discovery", async ({ page }) => {
  4   |   await page.goto("/v2/en/dashboard");
  5   | 
  6   |   const navigation = page.getByRole("navigation", { name: "Dashboard navigation" });
  7   |   for (const [label, href] of [
  8   |     ["Dashboard", "/dashboard"],
  9   |     ["Government schemes", "/dashboard/schemes"],
  10  |     ["State support", "/dashboard/state-support"],
  11  |   ]) {
  12  |     await expect(navigation.getByRole("link", { name: label })).toHaveAttribute("href", href);
  13  |   }
  14  | 
  15  | });
  16  | 
  17  | test("dashboard catalog routes show their modular view and retain the expected catalog filter", async ({ page }) => {
  18  |   const views = [
  19  |     { path: "/dashboard/schemes", title: "Government schemes", filter: undefined },
  20  |     { path: "/dashboard/state-support", title: "State support", filter: ["Coverage", "state"] },
  21  |   ] as const;
  22  | 
  23  |   for (const view of views) {
  24  |     await page.goto(view.path);
  25  |     await expect(page.getByRole("heading", { level: 1, name: view.title })).toBeVisible();
  26  |     if (view.filter) await expect(page.getByLabel(view.filter[0])).toHaveValue(view.filter[1]);
  27  |   }
  28  | });
  29  | 
  30  | test("dashboard scheme views keep the workspace navigation usable on mobile", async ({ page }) => {
  31  |   await page.setViewportSize({ width: 390, height: 844 });
  32  |   await page.goto("/v2/en/dashboard/state-support");
  33  | 
  34  |   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
> 35  |   await page.getByRole("button", { name: "Open dashboard menu" }).click();
      |                                                                   ^ Error: locator.click: Test timeout of 30000ms exceeded.
  36  |   const navigation = page.getByRole("navigation", { name: "Dashboard navigation" });
  37  |   await expect(navigation.getByRole("link", { name: "State support" })).toBeVisible();
  38  |   await expect(navigation.getByRole("link", { name: "State support" })).toHaveClass(/active/);
  39  | });
  40  | 
  41  | // The discover tests read real rows from Supabase so they do not depend on specific scheme names.
  42  | const SUPABASE_URL = process.env.NEXT_PUBLIC_V2_SUPABASE_URL;
  43  | const SUPABASE_KEY = process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY;
  44  | const todayIST = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  45  | 
  46  | type Row = { slug: string; name: string; short_name: string | null; closes_at: string | null; opens_at: string | null };
  47  | 
  48  | async function pickSchemes(filter: string): Promise<Row[]> {
  49  |   const res = await fetch(`${SUPABASE_URL}/rest/v1/schemes?select=slug,name,short_name,closes_at,opens_at&is_published=eq.true&${filter}&limit=30`, {
  50  |     headers: { apikey: SUPABASE_KEY! },
  51  |   });
  52  |   const rows = (await res.json()) as Row[];
  53  |   // Only names the search box can match literally.
  54  |   return rows.filter((r) => /^[A-Za-z0-9 :&'-]+$/.test(r.name));
  55  | }
  56  | 
  57  | const label = (r: Row) => r.short_name || r.name;
  58  | 
  59  | test.describe("discover views (live data)", () => {
  60  |   test.skip(!SUPABASE_URL || !SUPABASE_KEY, "needs NEXT_PUBLIC_V2_SUPABASE_* in the environment");
  61  | 
  62  |   test("cards and list show deadline facts only for schemes that store a closing date", async ({ page }) => {
  63  |     await page.setViewportSize({ width: 375, height: 812 });
  64  |     const [dated] = await pickSchemes(`closes_at=gte.${todayIST}&order=closes_at`);
  65  |     const [undated] = await pickSchemes("closes_at=is.null");
  66  |     expect(dated, "expected at least one scheme with a future closing date").toBeTruthy();
  67  |     expect(undated, "expected at least one scheme without a closing date").toBeTruthy();
  68  | 
  69  |     for (const view of ["cards", "list"] as const) {
  70  |       await page.goto(`/v2/en?view=${view}&q=${encodeURIComponent(dated.name)}`);
  71  |       await expect(page.getByRole("link", { name: view === "cards" ? "Cards" : "List" })).toHaveAttribute("aria-current", "page");
  72  |       await expect(page.getByRole("heading", { name: label(dated) }).first()).toBeVisible();
  73  |       await expect(page.getByText(/days? left|Closes today/).first()).toBeVisible();
  74  |     }
  75  | 
  76  |     await page.goto(`/v2/en?view=cards&q=${encodeURIComponent(undated.name)}`);
  77  |     await expect(page.getByRole("heading", { name: label(undated) }).first()).toBeVisible();
  78  |     expect(await page.getByText(/days? left|Closes today|Closed/).count()).toBe(0);
  79  |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  80  |     for (const control of [page.getByRole("link", { name: "List" }), page.getByRole("button", { name: "Open filters" })]) {
  81  |       const box = await control.boundingBox();
  82  |       expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  83  |     }
  84  |   });
  85  | 
  86  |   test("calendar view lists a stored closing date in its month and shows a plain empty month", async ({ page }) => {
  87  |     await page.setViewportSize({ width: 375, height: 812 });
  88  |     await page.goto("/v2/en?view=calendar&month=1950-01");
  89  |     await expect(page.getByText("No listed opening or closing dates this month.")).toBeVisible();
  90  |     await expect(page.getByRole("link", { name: "Next month" })).toHaveAttribute("href", /month=1950-02/);
  91  |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  92  | 
  93  |     const [dated] = await pickSchemes(`closes_at=gte.${todayIST}&order=closes_at`);
  94  |     expect(dated, "expected at least one scheme with a future closing date").toBeTruthy();
  95  |     const month = dated.closes_at!.slice(0, 7);
  96  |     await page.goto(`/v2/en?view=calendar&month=${month}`);
  97  |     await expect(page.getByRole("link", { name: label(dated) }).first()).toBeVisible();
  98  |     await page.setViewportSize({ width: 1280, height: 900 });
  99  |     await expect(page.getByRole("link", { name: label(dated) }).first()).toBeVisible();
  100 |     expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  101 | 
  102 |     // A stored opening date appears too, labelled "Opens", in its own month.
  103 |     const [opened] = await pickSchemes("opens_at=not.is.null&order=opens_at.desc");
  104 |     expect(opened, "expected at least one scheme with an opening date").toBeTruthy();
  105 |     await page.goto(`/v2/en?view=calendar&month=${opened.opens_at!.slice(0, 7)}`);
  106 |     await expect(page.getByRole("link", { name: `Opens ${label(opened)}` }).first()).toBeVisible();
  107 |   });
  108 | 
  109 |   test("closing sort and deadline window return only dated, upcoming schemes", async ({ page }) => {
  110 |     await page.goto("/v2/en?sort=closing");
  111 |     await expect(page.getByText(/Showing/).first()).toBeVisible();
  112 |     const withDeadline = page.getByText(/days? left|Closes today/);
  113 |     expect(await withDeadline.count()).toBeGreaterThan(0);
  114 |     expect(await page.getByText(/^Closed$/).count()).toBe(0);
  115 | 
  116 |     // Nothing in the data closes within 7 days of today only if no stored date falls in that window.
  117 |     const upcoming = await pickSchemes(`closes_at=gte.${todayIST}&closes_at=lte.${new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)}`);
  118 |     await page.goto("/v2/en?deadline=7");
  119 |     if (upcoming.length === 0) await expect(page.getByText("No schemes match these filters.")).toBeVisible();
  120 |     else await expect(page.getByText(/days? left|Closes today/).first()).toBeVisible();
  121 |   });
  122 | 
  123 |   test("topic filter keeps only schemes with that tag and survives hostile input", async ({ page }) => {
  124 |     await page.goto("/v2/en?topic=pension");
  125 |     const count = await page.getByText(/^[\d,]+ schemes$/).first().textContent();
  126 |     expect(Number((count ?? "").replace(/[^\d]/g, ""))).toBeGreaterThan(0);
  127 |     expect(Number((count ?? "").replace(/[^\d]/g, ""))).toBeLessThan(4771);
  128 | 
  129 |     // Reserved filter characters must not break the query or the page.
  130 |     for (const url of [`/en?q=${encodeURIComponent("loan, subsidy")}`, `/en?topic=${encodeURIComponent("a,b}")}`, "/en?sort=best&deadline=999", "/en?view=calendar&month=0099-01"]) {
  131 |       const res = await page.goto(url);
  132 |       expect(res?.status()).toBe(200);
  133 |       await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  134 |     }
  135 |   });
```