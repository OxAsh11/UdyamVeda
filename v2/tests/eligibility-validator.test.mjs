import test from "node:test";
import assert from "node:assert/strict";
import { shouldBackfillEntityType } from "../../src/v2/lib/matching.mjs";
import { validateEligibilityRow } from "../scripts/validate-eligibility-review.mjs";

test("backfill predicate moves only the six entity values", () => {
  for (const v of ["sole","partnership","llp","pvt_ltd","cooperative","other"]) {
    assert.equal(shouldBackfillEntityType(v), true, v);
  }
  for (const v of ["general","woman","sc_st","obc","differently_abled","ex_serviceman", null, "", "something"]) {
    assert.equal(shouldBackfillEntityType(v), false, String(v));
  }
});

test("validator rejects out-of-vocabulary value", () => {
  const r = validateEligibilityRow({
    scheme_slug: "x", field: "founder_type", value: "women",
    evidence_quote: "Women entrepreneurs", evidence_source: "description",
    confidence: "high", reviewer_status: "pending"
  }, { schemeTextBySlug: { x: "Women entrepreneurs can apply" } });
  assert.equal(r.ok, false);
});

test("validator rejects missing quote", () => {
  const r = validateEligibilityRow({
    scheme_slug: "x", field: "state", value: "maharashtra",
    evidence_quote: "", evidence_source: "description",
    confidence: "high", reviewer_status: "pending"
  }, { schemeTextBySlug: { x: "For Maharashtra residents" } });
  assert.equal(r.ok, false);
});

test("validator rejects quote not found in cited source text", () => {
  const r = validateEligibilityRow({
    scheme_slug: "x", field: "state", value: "maharashtra",
    evidence_quote: "Only in Maharashtra", evidence_source: "description",
    confidence: "high", reviewer_status: "pending"
  }, { schemeTextBySlug: { x: "Open to all Indian citizens" } });
  assert.equal(r.ok, false);
});

test("validator accepts verbatim quote present in source", () => {
  const r = validateEligibilityRow({
    scheme_slug: "x", field: "state", value: "maharashtra",
    evidence_quote: "resident of Maharashtra", evidence_source: "who_can_apply",
    confidence: "high", reviewer_status: "pending"
  }, { schemeTextBySlug: { x: "Applicant must be a resident of Maharashtra state." } });
  assert.equal(r.ok, true);
});
