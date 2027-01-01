import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/v2/i18n/navigation";
import { normalizeMonth } from "@/v2/lib/schemes";
import type { Scheme, SchemeFilters } from "@/v2/lib/types";

type Params = Partial<Record<keyof SchemeFilters | "view" | "month" | "page", string>>;

type CalendarEvent = { scheme: Scheme; kind: "opens" | "closes" };

const focusClass = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  if (d.getUTCFullYear() < 1900 || d.getUTCFullYear() > 2100) return month;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function daysInMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function EventChip({ event, other, label }: { event: CalendarEvent; other: string | null; label: string }) {
  const closes = event.kind === "closes";
  return (
    <Link href={`/schemes/${event.scheme.slug}`} className={`block min-h-11 rounded border border-l-4 px-1.5 py-1 text-[11px] leading-tight ${focusClass}`} style={{ borderColor: "var(--line)", borderLeftColor: closes ? "var(--accent)" : "var(--muted)", background: "var(--surface)", color: "var(--ink)" }}>
      <span className="font-semibold">{label}</span> <span className="break-words">{event.scheme.short_name || event.scheme.name}</span>
      {other && <span className="mt-0.5 block" style={{ color: "var(--muted)" }}>{other}</span>}
    </Link>
  );
}

export async function CalendarView({ monthValue, schemes, basePath, params }: { monthValue: string; schemes: Scheme[]; basePath: string; params: Params }) {
  const [t, locale] = await Promise.all([getTranslations("explorer"), getLocale()]);
  const month = normalizeMonth(monthValue);
  const [y, m] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const totalDays = daysInMonth(month);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2023, 0, 1 + index))));
  // Each scheme appears once per stored date that falls in this month (opens and/or closes).
  const byDate = new Map<string, CalendarEvent[]>();
  for (const scheme of schemes) {
    for (const kind of ["opens", "closes"] as const) {
      const value = kind === "opens" ? scheme.opens_at : scheme.closes_at;
      const key = value?.slice(0, 7) === month ? value.slice(0, 10) : null;
      if (!key) continue;
      const list = byDate.get(key) ?? [];
      list.push({ scheme, kind });
      byDate.set(key, list);
    }
  }
  for (const list of byDate.values()) list.sort((a, b) => a.kind.localeCompare(b.kind) || (a.scheme.short_name || a.scheme.name).localeCompare(b.scheme.short_name || b.scheme.name));
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const formatDate = (value: string) => fmt.format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
  // The other stored date of the same scheme, so start and end are visible together.
  const otherDate = ({ scheme, kind }: CalendarEvent) => kind === "opens"
    ? (scheme.closes_at ? t("closes", { date: formatDate(scheme.closes_at) }) : null)
    : (scheme.opens_at ? t("opens", { date: formatDate(scheme.opens_at) }) : null);

  const hrefMonth = (next: string) => {
    const q = new URLSearchParams(Object.entries({ ...params, month: next, view: "calendar" }).filter(([, value]) => value) as [string, string][]);
    q.delete("page");
    const search = q.toString();
    return search ? `${basePath}?${search}` : basePath;
  };

  const navClass = `inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm ${focusClass}`;
  const cells: Array<{ date?: string; day?: number }> = [];
  for (let index = 0; index < firstWeekday; index++) cells.push({});
  for (let day = 1; day <= totalDays; day++) cells.push({ date: `${month}-${String(day).padStart(2, "0")}`, day });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("calendarHeading")}</h2>
        <div className="flex items-center gap-2">
          <Link href={hrefMonth(shiftMonth(month, -1))} className={navClass} style={{ borderColor: "var(--line)" }}>{t("prevMonth")}</Link>
          <span className="min-w-[10rem] text-center text-sm font-medium">{monthLabel}</span>
          <Link href={hrefMonth(shiftMonth(month, 1))} className={navClass} style={{ borderColor: "var(--line)" }}>{t("nextMonth")}</Link>
        </div>
      </div>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" style={{ color: "var(--muted)" }}>
        <span><strong>{t("calendarOpens")}</strong>: {t("calendarLegendOpens")}</span>
        <span><strong>{t("calendarCloses")}</strong>: {t("calendarLegendCloses")}</span>
      </p>

      {schemes.length === 0 && (
        <div className="dashboard-panel rounded-2xl border border-dashed p-8 text-center" style={{ borderColor: "var(--line)" }}>
          <p className="font-medium">{t("calendarEmpty")}</p>
        </div>
      )}

      <div className="hidden gap-2 md:grid md:grid-cols-7">
        {weekdays.map((weekday, weekdayIndex) => (
          <div key={weekdayIndex} className="px-2 text-xs font-medium" style={{ color: "var(--muted)" }}>{weekday}</div>
        ))}
        {cells.map((cell, index) => {
          const items = cell.date ? (byDate.get(cell.date) ?? []) : [];
          return (
            <div key={cell.date ?? `empty-${index}`} className="min-h-[96px] min-w-0 rounded-xl border p-2" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              {cell.day && <div className="text-xs font-medium" style={{ color: items.length ? "var(--ink)" : "var(--muted)" }}>{cell.day}</div>}
              {/* Scrolls instead of truncating, so a busy day still reaches every scheme. */}
              <div className="mt-1 max-h-44 space-y-1 overflow-y-auto" {...(items.length > 3 ? { tabIndex: 0, role: "group", "aria-label": t("calendarDayGroup", { count: items.length }) } : {})}>
                {items.map((event) => <EventChip key={`${event.scheme.id}-${event.kind}`} event={event} other={otherDate(event)} label={t(event.kind === "opens" ? "calendarOpens" : "calendarCloses")} />)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-3 md:hidden">
        {Array.from(byDate.entries()).sort(([left], [right]) => left.localeCompare(right)).map(([date, items]) => (
          <div key={date} className="dashboard-panel rounded-2xl border p-4">
            <div className="text-sm font-semibold">{new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`))}</div>
            <div className="mt-3 space-y-3">
              {items.map((event) => (
                <div key={`${event.scheme.id}-${event.kind}`} className="border-t pt-3 first:border-t-0 first:pt-0" style={{ borderColor: "var(--line)" }}>
                  <span className="mb-1 inline-block rounded-full border px-2 py-0.5 text-xs font-semibold" style={{ borderColor: event.kind === "closes" ? "var(--accent)" : "var(--line)" }}>{t(event.kind === "opens" ? "calendarOpens" : "calendarCloses")}</span>
                  <Link href={`/schemes/${event.scheme.slug}`} className={`block min-h-11 text-sm font-medium ${focusClass}`}>{event.scheme.short_name || event.scheme.name}</Link>
                  {otherDate(event) && <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{otherDate(event)}</div>}
                  {event.scheme.benefit_amount && <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{event.scheme.benefit_amount}</div>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
