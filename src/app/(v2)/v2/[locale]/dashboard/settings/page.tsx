import type { Metadata } from "next";
import { redirect } from "@/v2/nav/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SettingsForm } from "@/v2/components/dashboard/settings-form";
import { getActiveBusiness, getBusinesses } from "@/v2/lib/businesses";
import { createClient } from "@/v2/lib/supabase/server";
import type { Business, Profile } from "@/v2/lib/types";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("settings");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = (data as Profile | null) ?? ({ id: user.id, full_name: null, active_business_id: null } as Profile);
  const business = (await getActiveBusiness(user.id)) ?? ({
    id: "", user_id: user.id, business_name: null, sector: null, stage: null, state: null,
    district: null, founder_type: null, entity_type: null, initial_capital: null, employee_count: null, intent: null,
    has_gst: null, has_udyam: null, onboarding_done: false, is_default: false, compliance_done: [],
  } as Business);

  const businessCount = (await getBusinesses(user.id)).length;

  return (
    <div className="dashboard-content mx-auto max-w-5xl p-4 sm:p-5 md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t("title")}</h1>
        <p className="dashboard-muted mt-2 text-sm">{t("subtitle")}</p>
      </header>
      <SettingsForm key={business.id} businessCount={businessCount} profile={profile} business={business} email={user.email ?? ""} />
    </div>
  );
}


