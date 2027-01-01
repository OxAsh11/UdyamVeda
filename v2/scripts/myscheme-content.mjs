const decode = (value = "") => value
  .replace(/&amp;#39;|&#39;/g, "'")
  .replace(/&amp;amp;/g, "&")
  .replace(/&amp;/g, "&")
  .replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/&nbsp;/g, " ")
  .replace(/\u00a0/g, " ")
  .replace(/\u00e2\u201a\u00b9/g, "\u20b9")
  .replace(/\u00e2\u00b9/g, "\u20b9")
  .trim();

export function textContent(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(textContent).filter(Boolean).join("\n\n");
  if (!value || typeof value !== "object") return "";
  if (typeof value.text === "string") return value.text;
  if (Array.isArray(value.children)) return value.children.map(textContent).join("");
  if (Array.isArray(value.content)) return value.content.map(textContent).filter(Boolean).join("\n\n");
  if (typeof value.label === "string") return value.label;
  if (typeof value.value === "string") return value.value;
  return "";
}

export const clean = (value = "") => decode(textContent(value))
  .replace(/\r/g, "")
  .replace(/[ \t]+\n/g, "\n")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

export const stripMd = (value = "") => clean(value)
  .replace(/^#{1,6}\s+/gm, "")
  .replace(/\*\*/g, "")
  .replace(/__/g, "")
  .replace(/`/g, "")
  .replace(/\[(.*?)\]\((.*?)\)/g, "$1 ($2)")
  .trim();

export const bullets = (value = "") => {
  const source = clean(value);
  const minimumLength = value && typeof value === "object" ? 2 : 15;
  const lines = source.split("\n").map(line => line.trim()).filter(Boolean);
  const items = [];
  for (const line of lines) {
    const match = line.match(/^(?:[-*]|\d+[.)])\s+(.*)/);
    if (match) {
      const item = stripMd(match[1]);
      if (item && item.length > 2) items.push(item);
    }
  }
  if (items.length) return [...new Set(items)].slice(0, 30);
  return [...new Set(source.split(/\n\n+/).map(item => stripMd(item)).filter(item => item.length > minimumLength))].slice(0, 30);
};

export function applicationSteps(processes = []) {
  if (!Array.isArray(processes)) return bullets(processes);
  return processes.flatMap(process => {
    const content = process?.process_md || process?.process || process?.description || "";
    const steps = bullets(content);
    const mode = textContent(process?.mode?.label || process?.mode || "");
    if (mode && steps.length) steps[0] = `${mode}: ${steps[0]}`;
    return steps;
  }).filter(Boolean).slice(0, 30);
}
