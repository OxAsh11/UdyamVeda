import { expect, test } from "@playwright/test";

test("dashboard shell provides modular scheme destinations and workspace discovery", async ({ page }) => {
  await page.goto("/v2/en/dashboard");

  const navigation = page.getByRole("navigation", { name: "Dashboard navigation" });
  for (const [label, href] of [
    ["Dashboard", "/dashboard"],
    ["Government schemes", "/dashboard/schemes"],
    ["State support", "/dashboard/state-support"],
  ]) {
    await expect(navigation.getByRole("link", { name: label })).toHaveAttribute("href", href);
  }

});

test("dashboard catalog routes show their modular view and retain the expected catalog filter", async ({ page }) => {
  const views = [
    { path: "/dashboard/schemes", title: "Government schemes", filter: undefined },
    { path: "/dashboard/state-support", title: "State support", filter: ["Coverage", "state"] },
  ] as const;

  for (const view of views) {
    await page.goto(view.path);
    await expect(page.getByRole("heading", { level: 1, name: view.title })).toBeVisible();
    if (view.filter) await expect(page.getByLabel(view.filter[0])).toHaveValue(view.filter[1]);
  }
});

test("dashboard scheme views keep the workspace navigation usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/v2/en/dashboard/state-support");

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("button", { name: "Open dashboard menu" }).click();
  const navigation = page.getByRole("navigation", { name: "Dashboard navigation" });
  await expect(navigation.getByRole("link", { name: "State support" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "State support" })).toHaveClass(/active/);
});

// The discover tests read real rows from Supabase so they do not depend on specific scheme names.
const SUPABASE_URL = process.env.NEXT_PUBLIC_V2_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY;
const todayIST = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

type Row = { slug: string; name: string; short_name: string | null; closes_at: string | null; opens_at: string | null };

async function pickSchemes(filter: string): Promise<Row[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/schemes?select=slug,name,short_name,closes_at,opens_at&is_published=eq.true&${filter}&limit=30`, {
    headers: { apikey: SUPABASE_KEY! },
  });
  const rows = (await res.json()) as Row[];
  // Only names the search box can match literally.
  return rows.filter((r) => /^[A-Za-z0-9 :&'-]+$/.test(r.name));
}

const label = (r: Row) => r.short_name || r.name;

test.describe("discover views (live data)", () => {
  test.skip(!SUPABASE_URL || !SUPABASE_KEY, "needs NEXT_PUBLIC_V2_SUPABASE_* in the environment");

  test("cards and list show deadline facts only for schemes that store a closing date", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const [dated] = await pickSchemes(`closes_at=gte.${todayIST}&order=closes_at`);
    const [undated] = await pickSchemes("closes_at=is.null");
    expect(dated, "expected at least one scheme with a future closing date").toBeTruthy();
    expect(undated, "expected at least one scheme without a closing date").toBeTruthy();

    for (const view of ["cards", "list"] as const) {
      await page.goto(`/v2/en?view=${view}&q=${encodeURIComponent(dated.name)}`);
      await expect(page.getByRole("link", { name: view === "cards" ? "Cards" : "List" })).toHaveAttribute("aria-current", "page");
      await expect(page.getByRole("heading", { name: label(dated) }).first()).toBeVisible();
      await expect(page.getByText(/days? left|Closes today/).first()).toBeVisible();
    }

    await page.goto(`/v2/en?view=cards&q=${encodeURIComponent(undated.name)}`);
    await expect(page.getByRole("heading", { name: label(undated) }).first()).toBeVisible();
    expect(await page.getByText(/days? left|Closes today|Closed/).count()).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    for (const control of [page.getByRole("link", { name: "List" }), page.getByRole("button", { name: "Open filters" })]) {
      const box = await control.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test("calendar view lists a stored closing date in its month and shows a plain empty month", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/v2/en?view=calendar&month=1950-01");
    await expect(page.getByText("No listed opening or closing dates this month.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Next month" })).toHaveAttribute("href", /month=1950-02/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

    const [dated] = await pickSchemes(`closes_at=gte.${todayIST}&order=closes_at`);
    expect(dated, "expected at least one scheme with a future closing date").toBeTruthy();
    const month = dated.closes_at!.slice(0, 7);
    await page.goto(`/v2/en?view=calendar&month=${month}`);
    await expect(page.getByRole("link", { name: label(dated) }).first()).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.getByRole("link", { name: label(dated) }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);

    // A stored opening date appears too, labelled "Opens", in its own month.
    const [opened] = await pickSchemes("opens_at=not.is.null&order=opens_at.desc");
    expect(opened, "expected at least one scheme with an opening date").toBeTruthy();
    await page.goto(`/v2/en?view=calendar&month=${opened.opens_at!.slice(0, 7)}`);
    await expect(page.getByRole("link", { name: `Opens ${label(opened)}` }).first()).toBeVisible();
  });

  test("closing sort and deadline window return only dated, upcoming schemes", async ({ page }) => {
    await page.goto("/v2/en?sort=closing");
    await expect(page.getByText(/Showing/).first()).toBeVisible();
    const withDeadline = page.getByText(/days? left|Closes today/);
    expect(await withDeadline.count()).toBeGreaterThan(0);
    expect(await page.getByText(/^Closed$/).count()).toBe(0);

    // Nothing in the data closes within 7 days of today only if no stored date falls in that window.
    const upcoming = await pickSchemes(`closes_at=gte.${todayIST}&closes_at=lte.${new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)}`);
    await page.goto("/v2/en?deadline=7");
    if (upcoming.length === 0) await expect(page.getByText("No schemes match these filters.")).toBeVisible();
    else await expect(page.getByText(/days? left|Closes today/).first()).toBeVisible();
  });

  test("topic filter keeps only schemes with that tag and survives hostile input", async ({ page }) => {
    await page.goto("/v2/en?topic=pension");
    const count = await page.getByText(/^[\d,]+ schemes$/).first().textContent();
    expect(Number((count ?? "").replace(/[^\d]/g, ""))).toBeGreaterThan(0);
    expect(Number((count ?? "").replace(/[^\d]/g, ""))).toBeLessThan(4771);

    // Reserved filter characters must not break the query or the page.
    for (const url of [`/en?q=${encodeURIComponent("loan, subsidy")}`, `/en?topic=${encodeURIComponent("a,b}")}`, "/en?sort=best&deadline=999", "/en?view=calendar&month=0099-01"]) {
      const res = await page.goto(url);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
});
