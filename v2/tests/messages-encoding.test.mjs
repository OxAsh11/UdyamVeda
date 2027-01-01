import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../../src/v2/messages/", import.meta.url);

for (const file of readdirSync(dir).filter(f => f.endsWith(".json"))) {
  test(`messages/${file} is BOM-free valid JSON without double-encoded text`, () => {
    const text = readFileSync(new URL(file, dir), "utf8");
    assert.notEqual(text.charCodeAt(0), 0xfeff, "file must not start with a BOM");
    JSON.parse(text);
    // UTF-8 read as Windows-1252 and re-saved: "©" -> "Â©", "—" -> "â€”", "→" -> "â†’"
    assert.doesNotMatch(text, /Â[©·\u00a0-\u00bf]|â€|â†|Ã[\u0080-\u00bf]/, "double-encoded characters found");
  });
}
