import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:8000",
    browserName: "chromium",
    channel: "msedge",
    headless: true,
  },
});
