"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/v2/lib/supabase/server";

export type SaveSettingsState = { error?: string; success?: boolean };

export async function saveSettings(_prevState: SaveSettingsState, formData: FormData): Promise<SaveSettingsState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  if (!fullName) return { error: "Full name is required" };
  if (fullName.length > 120) return { error: "Full name must be 120 characters or fewer" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  const value = (key: string) => {
    const raw = String(formData.get(key) ?? "").trim();
    return raw || null;
  };
  const now = new Date().toISOString();
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: fullName, updated_at: now })
    .eq("id", user.id);
  if (profileError) return { error: "Could not save settings" };

  const businessValues = {
    business_name: value("business_name"),
    sector: value("sector"),
    stage: value("stage"),
    state: value("state"),
    district: value("district"),
    founder_type: value("founder_type"),
    entity_type: value("entity_type"),
    initial_capital: value("initial_capital"),
    employee_count: value("employee_count"),
  };
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (businessId) {
    const { error } = await supabase
      .from("businesses")
      .update({ ...businessValues, updated_at: now })
      .eq("id", businessId)
      .eq("user_id", user.id);
    if (error) return { error: "Could not save settings" };
  } else {
    const { data: created, error } = await supabase
      .from("businesses")
      .insert({ user_id: user.id, is_default: false, ...businessValues, updated_at: now })
      .select("id")
      .single();
    if (error || !created) return { error: "Could not save settings" };
    const { error: activeError } = await supabase
      .from("profiles")
      .update({ active_business_id: created.id, updated_at: now })
      .eq("id", user.id);
    if (activeError) return { error: "Could not save settings" };
  }

  revalidatePath("/[locale]/dashboard", "layout");
  return { success: true };
}

