import type { ReactNode } from "react";
import { DashboardShell } from "@/v2/components/dashboard-shell";
import { BusinessSwitcher } from "@/v2/components/dashboard/business-switcher";
import { getActiveBusiness, getBusinesses } from "@/v2/lib/businesses";
import { COMPLIANCE_ITEMS } from "@/v2/lib/constants";
import { createClient, getUser } from "@/v2/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  const supabase = await createClient();
  let businessSwitcher: ReactNode = null;
  let legalSetup: { percent: number; completed: number; total: number } | null = null;

  if (user) {
    const [businesses, { data: profile }, active] = await Promise.all([
      getBusinesses(user.id),
      supabase.from("profiles").select("active_business_id").eq("id", user.id).maybeSingle(),
      getActiveBusiness(user.id),
    ]);
    businessSwitcher = <BusinessSwitcher businesses={businesses} activeBusinessId={profile?.active_business_id ?? null} />;
    if (active) {
      const done = active.compliance_done ?? [];
      const completed = COMPLIANCE_ITEMS.filter(item => done.includes(item.id)).length;
      legalSetup = { percent: Math.round((completed / COMPLIANCE_ITEMS.length) * 100), completed, total: COMPLIANCE_ITEMS.length };
    }
  }

  return (
    <DashboardShell businessSwitcher={businessSwitcher} legalSetup={legalSetup} account={user ? { email: user.email ?? null } : null}>
      {children}
    </DashboardShell>
  );
}
