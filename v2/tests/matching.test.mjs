import test from "node:test";
import assert from "node:assert/strict";
import { matchScheme, normalizeAnswer } from "../../src/v2/lib/matching.mjs";

const biz = (overrides = {}) => ({
  sector: "agriculture",
  state: "maharashtra",
  founder_type: "woman",
  stage: "operating",
  employee_count: "1_5",
  initial_capital: "under_5l",
  has_gst: "yes",
  has_udyam: "no",
  ...overrides,
});

const row = (scheme_slug, field, value) => ({ scheme_slug, field, value });

test("national coverage matches everyone", () => {
  const r = matchScheme(biz(), [row("s1", "coverage", "national")]);
  assert.equal(r.status, "match");
  assert.deepEqual(r.matched, ["coverage"]);
});

test("field with rows excludes a mismatch", () => {
  const r = matchScheme(biz({ state: "gujarat" }), [row("s1", "state", "maharashtra")]);
  assert.equal(r.status, "partial");
  assert.deepEqual(r.unmatched, ["state"]);
});

test("field with no rows does not restrict", () => {
  const r = matchScheme(biz({ founder_type: "woman" }), [row("s1", "sector", "agriculture")]);
  assert.equal(r.unmatched.includes("founder_type"), false);
  assert.equal(r.matched.includes("sector"), true);
});

test("missing business answer is neutral (unchecked)", () => {
  const r = matchScheme(biz({ state: null }), [row("s1", "state", "maharashtra")]);
  assert.equal(r.unmatched.includes("state"), false);
  assert.deepEqual(r.unchecked, ["state"]);
});

test("alias matches business category", () => {
  const r = matchScheme(biz({ sector: "retail" }), [row("s1", "sector", "business")]);
  assert.equal(r.matched.includes("sector"), true);
});

test("normalizes case/trim/underscores", () => {
  assert.equal(normalizeAnswer("  Tamil_Nadu "), "tamil_nadu");
  const r = matchScheme(biz({ state: "tamil-nadu" }), [row("s1", "state", "tamil_nadu")]);
  assert.equal(r.matched.includes("state"), true);
});

test("no_data when scheme has no eligibility rows", () => {
  const r = matchScheme(biz(), []);
  assert.equal(r.status, "no_data");
});

test("founder_type is a boost, not an exclusion", () => {
  const rows = [row("s1", "sector", "agriculture"), row("s1", "founder_type", "woman")];
  const general = matchScheme(biz({ founder_type: "general" }), rows);
  assert.equal(general.unmatched.includes("founder_type"), false);
  assert.equal(general.status, "match"); // sector matches, founder_type does not exclude
  assert.deepEqual(general.boosts, []);
  const woman = matchScheme(biz({ founder_type: "woman" }), rows);
  assert.equal(woman.status, "match");
  assert.deepEqual(woman.boosts, ["founder_type:woman"]);
});

test("founder_type boost missing when answer missing (no exclusion)", () => {
  const rows = [row("s1", "founder_type", "woman")];
  const r = matchScheme(biz({ founder_type: null }), rows);
  assert.equal(r.status, "no_data"); // no exclusion fields matched/unmatched; no_data/neutral
  assert.equal(r.unmatched.length, 0);
  assert.deepEqual(r.boosts, []);
});

test("exclusion stays only for sector, coverage, authority_type and state", () => {
  // stage/employee_count/has_gst etc must not exclude even if rows exist
  const rows = [row("s1", "stage", "idea"), row("s1", "has_gst", "yes"), row("s1", "employee_count", "0")];
  const r = matchScheme(biz({ stage: "scaling", has_gst: "no", employee_count: "21_plus" }), rows);
  assert.equal(r.unmatched.length, 0);
  assert.notEqual(r.status, "partial");
});
