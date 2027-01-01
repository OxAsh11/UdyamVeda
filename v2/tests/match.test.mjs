import test from "node:test";
import assert from "node:assert/strict";
import { matchProfile } from "../../src/v2/lib/match.mjs";

test("matchProfile matches sector but does not claim a state match for a central scheme", () => {
  assert.deepEqual(
    matchProfile({ sector: "agriculture", state: "maharashtra" }, { category: "agriculture", coverage: "central", state: null }),
    { sector: true, state: false }
  );
});

test("matchProfile matches an equal scheme state", () => {
  assert.deepEqual(
    matchProfile({ sector: "agriculture", state: "kerala" }, { category: "education", coverage: "state", state: "kerala" }),
    { sector: false, state: true }
  );
});

test("matchProfile does not match different state when scheme is state-specific", () => {
  assert.deepEqual(
    matchProfile({ sector: "agriculture", state: "maharashtra" }, { category: "agriculture", coverage: "state", state: "kerala" }),
    { sector: true, state: false }
  );
});

test("matchProfile returns false when business sector is missing", () => {
  assert.deepEqual(
    matchProfile({ sector: null, state: "maharashtra" }, { category: "agriculture", coverage: "state", state: "maharashtra" }),
    { sector: false, state: true }
  );
});
