import { expect, test } from "@playwright/test";

test("scheme cards separate coverage and state with a readable middle dot", async ({ page }) => {
  await page.goto("/v2/en");
  await expect(page.locator("[data-loading]")).toHaveCount(0);
  const bodyText = await page.locator("body").innerText();

  expect(bodyText).not.toContain("\uFFFD");
  expect(bodyText).not.toContain("Â·");
  expect(bodyText).toMatch(/State · [\p{L}]/u);
  await expect(page.locator("a[href^='/schemes/']").first()).toBeVisible();
});

test("scheme details render structured source text instead of object placeholders", async ({ page }) => {
  for (const slug of ["ahst", "ahstc-dc", "atihcdohs"]) {
    await page.goto(`/v2/en/schemes/${slug}`);
    await expect(page.locator("[data-loading]")).toHaveCount(0);
    const bodyText = await page.locator("body").innerText();

    expect(bodyText, slug).not.toContain("\uFFFD");
    expect(bodyText, slug).not.toContain("[object Object]");
    expect(bodyText, slug).not.toContain("Â·");
    expect(bodyText, slug).toMatch(/State · [\p{L}]/u);
  }
});
