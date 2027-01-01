import test from "node:test";
import assert from "node:assert/strict";
import { applicationSteps, bullets, textContent } from "../scripts/myscheme-content.mjs";

test("extracts readable text from myScheme rich text blocks", () => {
  const blocks = [
    { type: "paragraph", children: [{ text: "First paragraph." }] },
    { type: "paragraph", children: [{ text: "Second paragraph." }] },
  ];

  assert.equal(textContent(blocks), "First paragraph.\n\nSecond paragraph.");
});

test("normalizes rich text benefit arrays into separate readable items", () => {
  const benefits = [
    { type: "block_quote", children: [{ text: "Skill Training", bold: true }] },
    { type: "paragraph", children: [{ text: "Training cost reimbursement" }] },
  ];

  assert.deepEqual(bullets(benefits), ["Skill Training", "Training cost reimbursement"]);
});

test("prefers normalized application markdown and supports rich process nodes", () => {
  const process = [
    {
      mode: "Offline",
      process: [{ type: "paragraph", children: [{ text: "Submit the completed form." }] }],
      process_md: "1. Submit the completed form.\n2. Attach supporting documents.",
    },
  ];

  assert.deepEqual(applicationSteps(process), [
    "Offline: Submit the completed form.",
    "Attach supporting documents.",
  ]);
});
