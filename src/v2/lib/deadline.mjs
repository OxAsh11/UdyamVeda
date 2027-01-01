export function todayInIST(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

function toUtcDay(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function deadlineInfo(scheme, todayIso = todayInIST()) {
  const closes = toUtcDay(scheme?.closes_at);
  const today = toUtcDay(todayIso);
  if (closes === null || today === null) return { kind: "none", days: null };
  const days = Math.round((closes - today) / 86400000);
  if (days < 0) return { kind: "closed", days: null };
  if (days === 0) return { kind: "today", days: 0 };
  return { kind: "open", days };
}
