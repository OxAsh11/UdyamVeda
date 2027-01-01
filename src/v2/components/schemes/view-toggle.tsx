import { getTranslations } from "next-intl/server";
import { CalendarDays, LayoutGrid, List } from "lucide-react";
import { Link } from "@/v2/i18n/navigation";

type Params = Record<string, string | undefined>;
export async function ViewToggle({ view, basePath, params }: { view: "cards" | "list" | "calendar"; basePath: string; params: Params }) {
  const t = await getTranslations("explorer");
  const items: { key: "cards" | "list" | "calendar"; label: string; Icon: typeof LayoutGrid }[] = [
    { key: "cards", label: t("viewCards"), Icon: LayoutGrid },
    { key: "list", label: t("viewList"), Icon: List },
    { key: "calendar", label: t("viewCalendar"), Icon: CalendarDays },
  ];
  const href = (key: string) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    if (key === "cards") q.delete("view"); else q.set("view", key);
    q.delete("page");
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <div className="flex gap-2" role="group" aria-label={t("viewSwitcher")}>
      {items.map((item) => {
        const active = item.key === view;
        return (
          <Link
            key={item.key}
            href={href(item.key)}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
            title={item.label}
            className={`inline-flex size-11 items-center justify-center rounded-lg border ${active ? "dashboard-primary-button" : ""}`}
            style={active ? undefined : { borderColor: "var(--line)", color: "var(--ink)", background: "var(--surface)" }}
          >
            <item.Icon size={20} aria-hidden="true" />
          </Link>
        );
      })}
    </div>
  );
}
