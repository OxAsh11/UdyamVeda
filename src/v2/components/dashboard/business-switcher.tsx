"use client";

import { useState, useTransition } from "react";
import { Link, useRouter } from "@/v2/i18n/navigation";
import { Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { AddBusinessDialog } from "@/v2/components/dashboard/add-business-dialog";
import { switchBusiness } from "@/app/(v2)/v2/[locale]/dashboard/business-switcher-action";
import type { Business } from "@/v2/lib/types";

const ADD_VALUE = "__add__";

type Props = { businesses: Business[]; activeBusinessId: string | null };

export function BusinessSwitcher({ businesses, activeBusinessId }: Props) {
  const t = useTranslations("businesses");
  const td = useTranslations("dashboard");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [adding, setAdding] = useState(false);

  if (businesses.length === 0) return null;

  const name = (business: Business) => business.business_name || t("defaultName");

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const businessId = event.target.value;
    if (businessId === ADD_VALUE) { setAdding(true); return; }
    startTransition(async () => {
      await switchBusiness(businessId);
      router.refresh();
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <div className="flex items-center gap-1.5">
      <select
        aria-label={t("switchLabel")}
        value={activeBusinessId ?? businesses[0].id}
        disabled={pending}
        onChange={onChange}
        className="min-h-11 min-w-0 flex-1 truncate rounded-lg border px-2 text-xs font-semibold"
        style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
      >
        {businesses.map((business) => (
          <option key={business.id} value={business.id}>{name(business)}</option>
        ))}
        <option value={ADD_VALUE}>+ {t("addNew")}</option>
      </select>
      <Link href="/dashboard/settings" aria-label={td("navSettings")} title={td("navSettings")} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border dashboard-muted dashboard-hover-tint" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <Settings size={16} />
      </Link>
      </div>
      <AddBusinessDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
