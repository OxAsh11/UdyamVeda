import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyLinkPolicy, classifyProbe } from "../../src/v2/lib/link-policy.mjs";

const policy = {
  blockedHosts: ["bad.example", "dead.example.in"],
  overrides: {
    "fixed-scheme": { official_url: "https://real.gov.in/scheme", apply_url: null },
  },
};

test("keeps clean links untouched", () => {
  const out = applyLinkPolicy("any", { official_url: "https://scholarships.gov.in/", apply_url: null }, policy);
  assert.deepEqual(out, { official_url: "https://scholarships.gov.in/", apply_url: null });
});

test("clears a link on a blocked host, including subdomains and trailing dots", () => {
  const out = applyLinkPolicy("any", { official_url: "https://www.bad.example/x", apply_url: "https://dead.example.in./y" }, policy);
  assert.deepEqual(out, { official_url: null, apply_url: null });
});

test("clears malformed and non-http links", () => {
  const out = applyLinkPolicy("any", { official_url: "javascript:alert(1)", apply_url: "not a url" }, policy);
  assert.deepEqual(out, { official_url: null, apply_url: null });
});

test("a per-scheme override wins over whatever the source says, even a blocked link", () => {
  const out = applyLinkPolicy("fixed-scheme", { official_url: "https://bad.example/old", apply_url: "https://scholarships.gov.in/" }, policy);
  assert.deepEqual(out, { official_url: "https://real.gov.in/scheme", apply_url: null });
});

test("an override that points at a blocked host is still cleared", () => {
  const p = { blockedHosts: ["bad.example"], overrides: { s: { official_url: "https://bad.example/" } } };
  assert.equal(applyLinkPolicy("s", { official_url: "https://ok.gov.in/", apply_url: null }, p).official_url, null);
});

test("is idempotent, so the sync hash is stable between runs", () => {
  const once = applyLinkPolicy("any", { official_url: "https://www.bad.example/x", apply_url: "https://ok.gov.in/a" }, policy);
  assert.deepEqual(applyLinkPolicy("any", once, policy), once);
});

test("the shipped policy file blocks the known hijacked domains", () => {
  const shipped = JSON.parse(readFileSync("config/link-policy.json", "utf8"));
  const out = applyLinkPolicy("elevate-karnataka-2025", { official_url: "https://www.missionstartupkarnataka.org/elevate/", apply_url: null }, shipped);
  assert.equal(out.official_url, null);
  assert.ok(shipped.blockedHosts.includes("linkslotgacor.ro"));
});

test("classifyProbe flags gambling spam text", () => {
  const r = classifyProbe({ url: "https://site.org/a", final: "https://site.org/a", body: "<h1>Situs Slot Gacor Hari Ini</h1>" });
  assert.equal(r.verdict, "spam");
});

test("classifyProbe flags a redirect to an unrelated suspicious domain", () => {
  const r = classifyProbe({ url: "https://site.org/a", final: "https://linkslotgacor.ro/", body: "" });
  assert.equal(r.verdict, "suspicious-redirect");
});

test("classifyProbe does not flag http to https or www changes on the same domain", () => {
  const r = classifyProbe({ url: "http://site.org/a", final: "https://www.site.org/a", body: "normal page" });
  assert.equal(r.verdict, "ok");
});

test("classifyProbe reports a cross-domain redirect to a normal domain without condemning it", () => {
  const r = classifyProbe({ url: "https://old.org/a", final: "https://new.org/a", body: "" });
  assert.equal(r.verdict, "cross-domain");
});

test("cleanUrl keeps normal links and drops empty or hijacked ones", async () => {
  const { cleanUrl } = await import("../../src/v2/lib/link-policy.mjs");
  assert.equal(cleanUrl("http://example.org/page?x=1", policy), "http://example.org/page?x=1");
  assert.equal(cleanUrl(null, policy), null);
  assert.equal(cleanUrl("data:text/html,hi", policy), null);
  assert.equal(cleanUrl("https://bad.example.", policy), null);
});
