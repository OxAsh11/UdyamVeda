import { chromium } from "@playwright/test";
import { writeFileSync } from "fs";
import { join } from "path";

const save = (name, buf) => {
  try { writeFileSync(join("C:/git_projects/UdyamVedaNewSite", `.screenshots/${name}.png`), buf); } catch {}
};

import { mkdirSync } from "fs";
mkdirSync("C:/git_projects/UdyamVedaNewSite/.screenshots", { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

console.log("\n── 1. English (root /) ──────────────────────");
await page.goto("http://localhost:3012", { waitUntil: "networkidle" });
console.log("Status: OK");
console.log("Title :", await page.title());
console.log("H1    :", await page.locator("h1").first().textContent().catch(() => "none"));
save("01-en", await page.screenshot());

const sel = page.locator("select[aria-label]");
const visible = await sel.isVisible().catch(() => false);
console.log("Switcher visible:", visible);
if (visible) {
  const opts = await sel.locator("option").allTextContents();
  console.log("Options:", opts.join(" · "));
}

console.log("\n── 2. Switch → Hindi (/hi/) ─────────────────");
if (visible) await sel.selectOption("hi");
await page.waitForURL(/\/hi/, { timeout: 6000 }).catch(() => {});
await page.waitForLoadState("networkidle");
console.log("URL:", page.url());
console.log("H1 :", await page.locator("h1").first().textContent().catch(() => "none"));
save("02-hi", await page.screenshot());

console.log("\n── 3. Switch → Tamil (/ta/) ─────────────────");
await page.locator("select[aria-label]").selectOption("ta");
await page.waitForURL(/\/ta/, { timeout: 6000 }).catch(() => {});
await page.waitForLoadState("networkidle");
console.log("URL:", page.url());
console.log("H1 :", await page.locator("h1").first().textContent().catch(() => "none"));
save("03-ta", await page.screenshot());

console.log("\n── 4. Switch → Bengali (/bn/) ───────────────");
await page.locator("select[aria-label]").selectOption("bn");
await page.waitForURL(/\/bn/, { timeout: 6000 }).catch(() => {});
await page.waitForLoadState("networkidle");
console.log("URL:", page.url());
console.log("H1 :", await page.locator("h1").first().textContent().catch(() => "none"));
save("04-bn", await page.screenshot());

await browser.close();
console.log("\nScreenshots → C:/git_projects/UdyamVedaNewSite/.screenshots/");
