import fs from "node:fs/promises";

const LOCALES = ["hi","bn","ta","te","mr","gu","kn","ml","pa","or","as","mai","kok","ne","mni","ur","sd","ks","sa","brx","sat","doi"];
const en = JSON.parse(await fs.readFile("../src/v2/messages/en.json", "utf8"));

function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = String(v);
  }
  return out;
}
function unflatten(flat) {
  const out = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split(".");
    let cur = out;
    for (let i = 0; i < parts.length - 1; i++) { cur[parts[i]] ??= {}; cur = cur[parts[i]]; }
    cur[parts[parts.length - 1]] = value;
  }
  return out;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SEP = "\n[[[SEP]]]\n";

async function translateBatch(texts, lang) {
  const joined = texts.join(SEP);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(joined)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const translated = (data?.[0] || []).map((part) => part?.[0] ?? "").join("");
  const parts = translated.split(/\n?\[\[\[SEP\]\]\]\n?/);
  if (parts.length !== texts.length) throw new Error(`split mismatch ${parts.length}/${texts.length}`);
  return parts;
}

const flatEn = flatten(en);
const keys = Object.keys(flatEn);
const BATCH = 20;

async function translateLocale(lang) {
  // skip if already complete (same key count and not identical to en)
  try {
    const existing = JSON.parse(await fs.readFile(`../src/v2/messages/${lang}.json`, "utf8"));
    const flatEx = flatten(existing);
    const same = JSON.stringify(flatEx) === JSON.stringify(flatEn);
    if (!same && Object.keys(flatEx).length === keys.length) {
      console.log(`Skip ${lang} (already complete)`);
      return;
    }
  } catch {}
  const out = {};
  for (let i = 0; i < keys.length; i += BATCH) {
    const batchKeys = keys.slice(i, i + BATCH);
    const batchSrc = batchKeys.map((k) => {
      const src = flatEn[k];
      const ph = [...src.matchAll(/\{[^}]+\}/g)].map((m) => m[0]);
      let t = src;
      ph.forEach((p, idx) => { t = t.replaceAll(p, `__PH_${idx}__`); });
      return { t, ph };
    });
    let translated;
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        translated = await translateBatch(batchSrc.map(x=>x.t), lang);
        break;
      } catch {
        if (attempt === 3) translated = batchSrc.map(x=>x.t);
        else await sleep(400 * (attempt + 1));
      }
    }
    batchKeys.forEach((k, j) => {
      let v = translated[j] ?? batchSrc[j].t;
      batchSrc[j].ph.forEach((p, idx) => { v = v.replaceAll(`__PH_${idx}__`, p).replaceAll(`__ PH_${idx} __`, p).replaceAll(`__PH_ ${idx}__`, p); });
      out[k] = v;
    });
    await sleep(60);
  }
  await fs.writeFile(`messages/${lang}.json`, JSON.stringify(unflatten(out), null, 2) + "\n", "utf8");
  console.log(`Translated ${lang}: ${keys.length}/${keys.length} keys`);
}

// run with limited concurrency
const queue = [...LOCALES];
const workers = Array.from({length: 3}, async () => {
  while (queue.length) {
    const lang = queue.shift();
    if (!lang) break;
    await translateLocale(lang);
  }
});
await Promise.all(workers);
console.log("done");
