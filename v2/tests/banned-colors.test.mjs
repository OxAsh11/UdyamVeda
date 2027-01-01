import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Raw colour utilities bypass the theme tokens and break in dark mode (AGENTS.md UI theme rules).
const BANNED = /\b(bg-white|text-(gray|slate)-\d+|bg-slate-\d+|border-slate-\d+|bg-indigo-50|text-indigo-700)\b/;
// Paths exempt from the rule, each with the reason.
const ALLOWLIST = [];

function* walkAll(dirs) {
  for (const d of dirs) yield* walk(d);
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) yield p;
  }
}

test("no banned colour utilities in src", () => {
  const hits = [];
  for (const file of walkAll(["../src/v2", "../src/app/(v2)"])) {
    const rel = file.split(path.sep).join("/");
    if (ALLOWLIST.some(([p]) => rel.endsWith(p))) continue;
    fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
      if (BANNED.test(line)) hits.push(`${rel}:${i + 1}`);
    });
  }
  assert.deepEqual(hits, []);
});
