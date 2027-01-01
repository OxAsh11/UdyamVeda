// Pure validation for the Documents page (no I/O) so node --test can import it.
export const DOCUMENT_CATEGORIES = ["registration", "licence", "tax", "financial", "identity", "other"];

/** Returns { ok: true, value } or { ok: false, error } for a submitted document link. */
export function parseDocumentInput(input, policy, itemIds = []) {
  const item = String(input?.compliance_item ?? "").trim();
  if (item && !itemIds.includes(item)) return { ok: false, error: "item" };
  const title = String(input?.title ?? "").trim();
  const note = String(input?.note ?? "").trim();
  const category = String(input?.category ?? "other");
  const raw = String(input?.url ?? "").trim();
  if (!title || title.length > 120) return { ok: false, error: "title" };
  if (!DOCUMENT_CATEGORIES.includes(category)) return { ok: false, error: "category" };
  if (note.length > 500) return { ok: false, error: "note" };
  if (!raw || raw.length > 2000) return { ok: false, error: "url" };
  let url;
  try { url = new URL(raw); } catch { return { ok: false, error: "url" }; }
  if (url.protocol !== "http:" && url.protocol !== "https:") return { ok: false, error: "url" };
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (policy.blockedHosts.some(h => host === h || host.endsWith("." + h))) return { ok: false, error: "url" };
  return { ok: true, value: { title, note: note || null, category, url: url.href, compliance_item: item || null } };
}
