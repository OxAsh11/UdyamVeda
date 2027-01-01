import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { probeLink } from "../scripts/lib/probe-links.mjs";

function serve(handler) {
  return new Promise(resolve => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

test("probeLink reports spam served on the page", async () => {
  const { server, port } = await serve((_req, res) => { res.setHeader("content-type", "text/html"); res.end("<h1>Situs Slot Gacor</h1>"); });
  try {
    const result = await probeLink(`http://127.0.0.1:${port}/`);
    assert.equal(result.verdict, "spam");
  } finally { server.close(); }
});

test("probeLink follows a redirect and reports it as cross-domain", async () => {
  const target = await serve((_req, res) => { res.setHeader("content-type", "text/html"); res.end("fine"); });
  const origin = await serve((_req, res) => { res.statusCode = 302; res.setHeader("location", `http://127.0.0.1:${target.port}/landing`); res.end(); });
  try {
    // localhost -> 127.0.0.1 are different hosts, so this is a cross-domain hop.
    const result = await probeLink(`http://localhost:${origin.port}/`);
    assert.equal(result.verdict, "cross-domain");
    assert.equal(result.final, `http://127.0.0.1:${target.port}/landing`);
  } finally { origin.server.close(); target.server.close(); }
});

test("probeLink reports an unreachable host as an error without throwing", async () => {
  const { server, port } = await serve((_req, res) => res.end());
  server.close(); // port now closed
  const result = await probeLink(`http://127.0.0.1:${port}/`);
  assert.ok(result.error);
});
