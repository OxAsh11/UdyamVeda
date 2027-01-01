import { readFileSync } from "node:fs";
import { expect, test, type Page, type Route } from "@playwright/test";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
};

const user = {
  id: "11111111-1111-4111-8111-111111111111",
  aud: "authenticated",
  role: "authenticated",
  email: "test@example.com",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: { full_name: "Test User" },
  created_at: "2026-01-01T00:00:00.000Z",
  confirmed_at: "2026-01-01T00:00:00.000Z",
  identities: [{ id: "test-identity", provider: "email", identity_data: { email: "test@example.com" } }],
};

const session = {
  access_token: "stub-access-token",
  token_type: "bearer",
  expires_in: 3600,
  refresh_token: "stub-refresh-token",
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user,
};

type StubOptions = {
  query?: (url: URL) => boolean;
  delay?: number;
  status?: number;
};

async function stubAuth(page: Page, pathname: string, response: unknown, options: StubOptions = {}) {
  await page.route(
    (url: URL) => url.pathname.startsWith("/auth/v1/"),
    (route: Route) => route.request().method() === "OPTIONS"
      ? route.fulfill({ status: 204, headers: corsHeaders })
      : route.fallback(),
  );
  await page.route(
    (url: URL) => url.pathname === pathname && (!options.query || options.query(url)),
    async (route: Route) => {
      if (options.delay) await new Promise(resolve => setTimeout(resolve, options.delay));
      await route.fulfill({
        status: options.status ?? 200,
        contentType: "application/json",
        headers: corsHeaders,
        body: JSON.stringify(response),
      });
    },
  );
}

async function fillEmailLogin(page: Page, { email = "test@example.com", password = "password123" } = {}) {
  await page.getByRole("tab", { name: "Email" }).click();
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
}

function authAlert(page: Page) {
  return page.locator(".auth-alert[role='alert']");
}

function authStatus(page: Page) {
  return page.locator(".auth-alert[role='status']");
}

function supabaseProjectRef(): string {
  try {
    const envText = readFileSync("../.env.local", "utf8");
    const url = envText.match(/NEXT_PUBLIC_V2_SUPABASE_URL=(.*)/)?.[1]?.trim();
    return url ? new URL(url).hostname.split(".")[0] : "localhost";
  } catch {
    return "localhost";
  }
}

async function seedRecoverySession(page: Page) {
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
  await page.context().addCookies([{
    name: `sb-${supabaseProjectRef()}-auth-token`,
    value,
    url: "http://localhost:8000",
    sameSite: "Lax",
  }]);
}

test("login and sign-up screens render in the app theme at desktop and mobile widths", async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/v2/en/login");
    await expect(page.getByRole("heading", { level: 1, name: "Welcome" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Mobile number" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Email" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();
    await expect(page.getByText("Mobile OTP sign-in is being set up")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.getByRole("button", { name: "Switch to night mode" }).click();
    await expect(page.getByRole("button", { name: "Switch to day mode" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.goto("/v2/en/signup");
    await expect(page.getByRole("heading", { level: 1, name: "Create your account" })).toBeVisible();
    await expect(page.getByLabel("Full Name")).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.getByRole("button", { name: "Switch to day mode" }).click();
    await expect(page.getByRole("button", { name: "Switch to night mode" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("login shows a loading state while credentials are checked", async ({ page }) => {
  await stubAuth(page, "/auth/v1/token", session, {
    query: (url: URL) => url.searchParams.get("grant_type") === "password",
    delay: 400,
  });
  await page.goto("/v2/en/login");
  await fillEmailLogin(page);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Signing in..." })).toBeDisabled();
});

test("login shows a generic error for wrong credentials", async ({ page }) => {
  await stubAuth(page, "/auth/v1/token", { message: "Invalid login credentials", code: "invalid_grant" }, {
    query: (url: URL) => url.searchParams.get("grant_type") === "password",
    status: 400,
  });
  await page.goto("/v2/en/login");
  await fillEmailLogin(page);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(authAlert(page)).toContainText("Email or password is incorrect");
  await expect(page).toHaveURL(/\/login$/);
});

test("login redirects to a safe same-site next path", async ({ page }) => {
  await stubAuth(page, "/auth/v1/token", session, {
    query: (url: URL) => url.searchParams.get("grant_type") === "password",
  });
  await page.goto("/v2/en/login?next=%2Fschemes%3Fx%3D1");
  await fillEmailLogin(page);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/schemes\?x=1$/);
});

test("login rejects an off-site next path and uses the dashboard", async ({ page }) => {
  await stubAuth(page, "/auth/v1/token", session, {
    query: (url: URL) => url.searchParams.get("grant_type") === "password",
  });
  await page.goto("/v2/en/login?next=https%3A%2F%2Fevil.example");
  await fillEmailLogin(page);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("sign-up explains that a duplicate email may already have an account", async ({ page }) => {
  await stubAuth(page, "/auth/v1/signup", { user: { ...user, identities: [] }, session: null });
  await page.goto("/v2/en/signup");
  await page.getByLabel("Full Name").fill("Test User");
  await page.locator("#signup-email").fill("test@example.com");
  await page.locator("#signup-password").fill("password123");
  await page.getByRole("button", { name: "Get started" }).click();
  await expect(authAlert(page)).toContainText("may already have an account");
  await expect(page).toHaveURL(/\/signup$/);
});

test("sign-up with confirmation enabled asks the user to check email", async ({ page }) => {
  await stubAuth(page, "/auth/v1/signup", { user, session: null });
  await page.goto("/v2/en/signup");
  await page.getByLabel("Full Name").fill("Test User");
  await page.locator("#signup-email").fill("test@example.com");
  await page.locator("#signup-password").fill("password123");
  await page.getByRole("button", { name: "Get started" }).click();
  await expect(authStatus(page)).toContainText("Check your email to confirm your account");
});

test("auth callback without confirmation details redirects to login with a readable message", async ({ page }) => {
  await page.goto("/v2/auth/callback?next=https%3A%2F%2Fevil.example");
  await expect(page).toHaveURL(/\/login\?error=confirmation$/);
  await expect(authAlert(page)).toContainText("invalid or has expired");
});

test("invalid or expired auth callback redirects to login with a readable message", async ({ page }) => {
  await stubAuth(page, "/auth/v1/verify", { message: "Invalid token", code: "invalid_grant" }, { status: 400 });
  await page.goto("/v2/auth/callback?token_hash=expired&type=signup&next=%2Fdashboard");
  await expect(page).toHaveURL(/\/login\?error=/);
  await expect(authAlert(page)).toContainText("invalid or has expired");
});

test("forgot password always confirms without revealing account existence", async ({ page }) => {
  await stubAuth(page, "/auth/v1/recover", {});
  await page.goto("/v2/en/forgot-password");
  await page.locator("#reset-email").fill("test@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(authStatus(page)).toContainText("If an account exists for");
  await expect(authStatus(page)).not.toContainText("does not exist");
});

test("reset password reports an invalid or expired link", async ({ page }) => {
  await page.goto("/v2/en/reset-password?error_description=Link%20expired");
  await expect(authAlert(page)).toContainText("could not be verified");
  await expect(page.getByRole("link", { name: "account recovery" })).toHaveAttribute("href", "/v2/en/forgot-password");
});

test("reset password updates the password when the recovery session is valid", async ({ page }) => {
  await stubAuth(page, "/auth/v1/user", user);
  await seedRecoverySession(page);
  await page.goto("/v2/en/reset-password");
  await expect(page.getByRole("heading", { level: 1, name: "Choose a new password" })).toBeVisible();
  await page.getByLabel("New password").fill("new-password-123");
  await page.getByLabel("Confirm password").fill("new-password-123");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page).toHaveURL(/\/login\?notice=password-updated/);
});
