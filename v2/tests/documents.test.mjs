import test from "node:test";
import assert from "node:assert/strict";
import { parseDocumentInput } from "../../src/v2/lib/documents.mjs";

const policy = { blockedHosts: ["bad.example"] };
const ok = { title: "GST certificate", url: "https://drive.google.com/file/d/1/view", category: "tax" };

test("accepts an https link and trims fields", () => {
  const r = parseDocumentInput({ ...ok, title: "  GST  ", note: " " }, policy);
  assert.equal(r.ok, true);
  assert.equal(r.value.title, "GST");
  assert.equal(r.value.note, null);
});
test("rejects non-http schemes and malformed urls", () => {
  for (const url of ["javascript:alert(1)", "data:text/html,x", "file:///c:/x", "ftp://a.b/c", "not a url", ""]) {
    assert.equal(parseDocumentInput({ ...ok, url }, policy).ok, false, url);
  }
});
test("rejects blocked hosts and subdomains", () => {
  assert.equal(parseDocumentInput({ ...ok, url: "https://bad.example/x" }, policy).ok, false);
  assert.equal(parseDocumentInput({ ...ok, url: "https://a.bad.example/x" }, policy).ok, false);
});
test("validates the linked checklist item against the allowed ids", () => {
  assert.equal(parseDocumentInput({ ...ok, compliance_item: "gst" }, policy, ["gst"]).value.compliance_item, "gst");
  assert.equal(parseDocumentInput(ok, policy, ["gst"]).value.compliance_item, null);
  assert.equal(parseDocumentInput({ ...ok, compliance_item: "nope" }, policy, ["gst"]).error, "item");
});
test("rejects bad title, category and oversize fields", () => {
  assert.equal(parseDocumentInput({ ...ok, title: " " }, policy).error, "title");
  assert.equal(parseDocumentInput({ ...ok, category: "x" }, policy).error, "category");
  assert.equal(parseDocumentInput({ ...ok, note: "n".repeat(501) }, policy).error, "note");
  assert.equal(parseDocumentInput({ ...ok, title: "t".repeat(121) }, policy).error, "title");
});
