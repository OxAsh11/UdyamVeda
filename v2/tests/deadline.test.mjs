import test from "node:test";
import assert from "node:assert/strict";
import { deadlineInfo, todayInIST } from "../../src/v2/lib/deadline.mjs";

test("deadlineInfo returns open with days remaining", () => {
  assert.deepEqual(deadlineInfo({ closes_at: "2026-12-25" }, "2026-12-18"), { kind: "open", days: 7 });
});

test("deadlineInfo returns today for same day", () => {
  assert.deepEqual(deadlineInfo({ closes_at: "2026-12-18" }, "2026-12-18"), { kind: "today", days: 0 });
});

test("deadlineInfo returns closed for past date", () => {
  assert.deepEqual(deadlineInfo({ closes_at: "2026-12-17" }, "2026-12-18"), { kind: "closed", days: null });
});

test("deadlineInfo returns none when closes_at is missing", () => {
  assert.deepEqual(deadlineInfo({ closes_at: null }, "2026-12-18"), { kind: "none", days: null });
  assert.deepEqual(deadlineInfo({}, "2026-12-18"), { kind: "none", days: null });
});

test("todayInIST returns YYYY-MM-DD string", () => {
  const value = todayInIST();
  assert.match(value, /^\d{4}-\d{2}-\d{2}$/);
});
