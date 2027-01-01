// Pure link-safety rules shared by the app, the sync scripts, the audit and the tests (no I/O here).
// The policy data itself lives in config/link-policy.json.

const SPAM = /slot\s?gacor|situs\s+slot|slot\s?(online|88|demo)|togel|judi\s+online|casino\s+online|bandar\s+(togel|judi|slot)|gacor|maxwin|link\s?slot/i;
const SUSPICIOUS_TLD = /\.(ro|ru|xyz|top|click|icu|site|online|shop|cc|vip|bet|buzz|cfd|sbs)$/;
const SECOND_LEVEL = new Set(["co.in", "org.in", "gov.in", "nic.in", "ac.in", "res.in", "edu.in", "net.in", "bank.in", "co.uk", "org.uk"]);

function hostOf(value) {
  try {
    return new URL(value).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return "";
  }
}

function registrable(host) {
  const labels = host.split(".");
  const lastTwo = labels.slice(-2).join(".");
  return SECOND_LEVEL.has(lastTwo) ? labels.slice(-3).join(".") : lastTwo;
}

/** Returns the URL if it is a well-formed http(s) link on a host that is not blocked, otherwise null. */
export function cleanUrl(value, policy) {
  if (!value) return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const blocked = policy.blockedHosts.some(entry => host === entry || host.endsWith("." + entry));
  return blocked ? null : value;
}

/** Applies overrides, then the blocklist, to a scheme's links. Idempotent. */
export function applyLinkPolicy(slug, links, policy) {
  const override = policy.overrides?.[slug] ?? {};
  const pick = key => (key in override ? override[key] : links[key] ?? null);
  return {
    official_url: cleanUrl(pick("official_url"), policy),
    apply_url: cleanUrl(pick("apply_url"), policy),
  };
}

/** Decides what a fetched link means. verdict: ok | spam | suspicious-redirect | cross-domain. */
export function classifyProbe({ url, final, body }) {
  if (body && SPAM.test(body)) return { verdict: "spam" };
  const finalHost = hostOf(final || url);
  const startHost = hostOf(url);
  if (finalHost && registrable(finalHost) !== registrable(startHost)) {
    return { verdict: SUSPICIOUS_TLD.test(finalHost) ? "suspicious-redirect" : "cross-domain" };
  }
  if (SUSPICIOUS_TLD.test(finalHost)) return { verdict: "suspicious-redirect" };
  return { verdict: "ok" };
}
