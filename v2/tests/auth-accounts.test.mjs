import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const migrationsDir = path.join(root, "supabase", "migrations");

function readProfilesMigration() {
  const files = readdirSync(migrationsDir)
    .filter(file => file.endsWith(".sql") && /profile/i.test(file))
    .sort();
  assert.ok(files.length >= 1, "expected at least one profiles migration");
  return files.map(file => readFileSync(path.join(migrationsDir, file), "utf8")).join("\n");
}

function readSource(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

test("profiles migration uses auth.users as the canonical identity store", () => {
  const sql = readProfilesMigration();

  assert.match(sql, /create\s+table\s+if\s+not\s+exists\s+public\.profiles/i);
  assert.match(sql, /id\s+uuid\s+primary\s+key\s+references\s+auth\.users\s*\(\s*id\s*\)\s+on\s+delete\s+cascade/i);
  assert.match(sql, /full_name\s+text/i);
  assert.match(sql, /created_at\s+timestamptz\s+not\s+null\s+default\s+now\(\)/i);
  assert.match(sql, /updated_at\s+timestamptz\s+not\s+null\s+default\s+now\(\)/i);
  assert.doesNotMatch(sql, /create\s+table(?:\s+if\s+not\s+exists)?\s+public\.users/i);
  assert.doesNotMatch(sql, /password/i);
  assert.doesNotMatch(sql, /\b(role|roles|business|questionnaire|eligibility)\b/i);
});

test("profiles migration enables restrictive row level security", () => {
  const sql = readProfilesMigration();

  assert.match(sql, /alter\s+table\s+public\.profiles\s+enable\s+row\s+level\s+security/i);
  assert.match(sql, /create\s+policy[\s\S]*?for\s+select[\s\S]*?auth\.uid\(\)\s*=\s*id/i);
  assert.match(sql, /create\s+policy[\s\S]*?for\s+update[\s\S]*?auth\.uid\(\)\s*=\s*id/i);
  assert.doesNotMatch(sql, /for\s+all\s+using\s*\(\s*true\s*\)/i);
  assert.doesNotMatch(sql, /to\s+anon/i);
});

test("profiles are provisioned once by a trigger with a backfill", () => {
  const sql = readProfilesMigration();

  assert.match(sql, /after\s+insert\s+on\s+auth\.users/i);
  assert.match(sql, /insert\s+into\s+public\.profiles/i);
  assert.match(sql, /on\s+conflict\s*\(\s*id\s*\)\s+do\s+nothing/i);
  assert.match(sql, /from\s+auth\.users/i);
});

test("client code does not write profiles independently", () => {
  const sourceFiles = [
    "../src/app/(v2)/v2/[locale]/(auth)/signup/page.tsx",
    "../src/app/(v2)/v2/auth/callback/route.ts",
    "../src/v2/lib/auth/next-path.ts",
    "../src/v2/components/dashboard/settings-form.tsx",
  ];

  for (const file of sourceFiles) {
    const source = readSource(file);
    assert.doesNotMatch(source, /from\s*\(\s*["']profiles["']\s*\)/, file);
    assert.doesNotMatch(source, /upsert\s*\(/, file);
    assert.doesNotMatch(source, /insert\s*\(/, file);
  }
});
