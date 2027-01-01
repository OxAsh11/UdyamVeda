export const ENTITY_TYPE_VALUES = new Set(["sole","partnership","llp","pvt_ltd","cooperative","other"]);
export const BENEFICIARY_VALUES = new Set(["general","woman","sc_st","obc","differently_abled","ex_serviceman"]);

export function shouldBackfillEntityType(value) {
  return typeof value === "string" && ENTITY_TYPE_VALUES.has(value);
}

export function normalizeAnswer(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().replace(/[-\s]+/g, "_").replace(/_+/g, "_");
}

// Compat: accept legacy/constants vocab and normalize to questions-seed canonical.
const ANSWER_ALIASES = {
  stage: { early: "registered", growth: "operating", established: "scaling" },
  employee_count: { "1-5": "1_5", "6-20": "6_20", "21-100": "21_plus", "100+": "21_plus", "1_5": "1_5", "6_20": "6_20", "21_plus": "21_plus" },
  initial_capital: { "<1L": "under_5l", "1L-10L": "5l_25l", "10L-50L": "25l_1cr", "50L-5Cr": "above_1cr", ">5Cr": "above_1cr" },
};

function canon(field, value) {
  const n = normalizeAnswer(value);
  if (!n) return "";
  const map = ANSWER_ALIASES[field];
  if (map && map[value]) return normalizeAnswer(map[value]);
  if (map && map[n]) return normalizeAnswer(map[n]);
  if (map) {
    for (const [k,v] of Object.entries(map)) { if (normalizeAnswer(k) === n) return normalizeAnswer(v); }
  }
  return n;
}

const SECTOR_ALIASES = {
  agriculture: new Set(["agriculture"]),
  business: new Set(["business","services","retail","manufacturing","technology","food_beverage","textile","construction","fitness","other"]),
};

function sectorMatches(schemeSector, businessSector) {
  const s = normalizeAnswer(schemeSector);
  const b = canon("sector", businessSector);
  if (!s || !b) return false;
  if (s === b) return true;
  const allowed = SECTOR_ALIASES[s];
  return Boolean(allowed && allowed.has(b));
}

// Exclusion fields are only those safe to hide a scheme on (structured, low false-negative risk).
const EXCLUSION_FIELDS = ["sector", "state", "coverage", "authority_type"];
// Boost fields never exclude; they only rank up.
const BOOST_FIELDS = ["founder_type"];

export function matchScheme(business, rows) {
  const byField = new Map();
  for (const row of rows || []) {
    if (!row || typeof row.field !== "string") continue;
    const f = normalizeAnswer(row.field);
    const v = canon(f, row.value);
    if (!f || !v) continue;
    if (!byField.has(f)) byField.set(f, new Set());
    byField.get(f).add(v);
  }
  if (byField.size === 0) {
    return { status: "no_data", matched: [], unmatched: [], unchecked: [], boosts: [] };
  }

  const matched = [];
  const unmatched = [];
  const unchecked = [];
  const boosts = [];

  for (const field of EXCLUSION_FIELDS) {
    const allowed = byField.get(field);
    if (!allowed || allowed.size === 0) continue;
    const answer = canon(field, business?.[field]);

    if (field === "coverage") {
      if (allowed.has("national")) { matched.push(field); continue; }
      if (!answer) { unchecked.push(field); continue; }
      const okCov = allowed.has(answer) || allowed.has("central");
      if (okCov) matched.push(field); else unmatched.push(field);
      continue;
    }

    if (!answer) { unchecked.push(field); continue; }

    let ok = false;
    if (field === "sector") {
      ok = [...allowed].some((s) => sectorMatches(s, answer));
    } else if (field === "state") {
      ok = allowed.has(answer);
    } else {
      ok = allowed.has(answer);
    }

    if (ok) matched.push(field); else unmatched.push(field);
  }

  for (const field of BOOST_FIELDS) {
    const allowed = byField.get(field);
    if (!allowed || allowed.size === 0) continue;
    const answer = canon(field, business?.[field]);
    if (!answer) continue;
    if (allowed.has(answer)) boosts.push(`${field}:${answer}`);
  }

  const status = unmatched.length > 0 ? "partial" : (matched.length > 0 ? "match" : "no_data");
  return { status, matched, unmatched, unchecked, boosts };
}
