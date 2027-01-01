// Fetches a link (following redirects by hand), and reports what it really leads to.
// Shared by the weekly audit and the scheme sync. Read-only; sends a generic user agent only.
import { classifyProbe } from "../../../src/v2/lib/link-policy.mjs";

const TRUSTED = /(\.gov\.in|\.nic\.in|\.gov|\.ac\.in|\.res\.in|\.edu\.in|\.edu)$/;

export function isTrustedHost(url) {
  try {
    return TRUSTED.test(new URL(url).hostname.toLowerCase().replace(/\.$/, ""));
  } catch {
    return false;
  }
}

export async function probeLink(url, { timeoutMs = 9000, maxHops = 6 } = {}) {
  let current = url;
  try {
    for (let hop = 0; hop < maxHops; hop++) {
      const res = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "user-agent": "Mozilla/5.0 (compatible; link-audit)" },
      });
      const location = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && location) {
        current = new URL(location, current).href;
        continue;
      }
      let body = "";
      if (res.status < 400 && /text\/html/.test(res.headers.get("content-type") ?? "")) {
        body = (await res.text()).slice(0, 300000);
      }
      return { url, final: current, status: res.status, ...classifyProbe({ url, final: current, body }) };
    }
    return { url, final: current, verdict: "ok", error: "too-many-redirects" };
  } catch (error) {
    return { url, final: current, verdict: "ok", error: error.cause?.code ?? error.name ?? "error" };
  }
}
