import fs from "node:fs/promises";

const LOCALES = ["mai","kok","ne","mni","ur","sd","ks","sa","brx","sat","doi"];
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
async function translateText(text, lang) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return (data?.[0] || []).map((part) => part?.[0] ?? "").join("") || text;
}
const flatEn = flatten(en);
const keys = Object.keys(flatEn);
for (const lang of LOCALES) {
  const outPath = `messages/${lang}.json`;
  try { await fs.access(outPath); console.log(`Skip ${lang} (exists)`); continue; } catch {}
  const out = {};
  let done = 0;
  for (const key of keys) {
    const src = flatEn[key];
    const placeholders = [...src.matchAll(/\{[^}]+\}/g)].map((m) => m[0]);
    let protectedText = src;
    placeholders.forEach((ph, i) => { protectedText = protectedText.replaceAll(ph, `__PH_${i}__`); });
    try {
      let translated = await translateText(protectedText, lang);
      placeholders.forEach((ph, i) => { translated = translated.replaceAll(`__PH_${i}__`, ph).replaceAll(`__ PH_${i} __`, ph); });
      out[key] = translated;
    } catch { out[key] = src; }
    done++;
    await sleep(120);
  }
  await fs.writeFile(outPath, JSON.stringify(unflatten(out), null, 2) + "\n", "utf8");
  console.log(`Translated ${lang}: ${done}/${keys.length} keys`);
}
console.log("done");
