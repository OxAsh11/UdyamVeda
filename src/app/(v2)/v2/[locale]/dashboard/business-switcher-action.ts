"use server";

import { revalidatePath } from "next/cache";
import { setActiveBusiness } from "@/v2/lib/businesses";
import { createClient } from "@/v2/lib/supabase/server";

export async function switchBusiness(businessId: string): Promise<void> {
  if (!businessId) return;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("id", businessId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!business) return;

  await setActiveBusiness(user.id, businessId);
  revalidatePath("/dashboard");
}

export type BusinessActionState = { error?: string };

export async function createBusinessAction(_prev: BusinessActionState, formData: FormData): Promise<BusinessActionState> {
  const name = String(formData.get("business_name") ?? "").trim();
  if (!name || name.length > 120) return { error: "invalid" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "auth" };
  const value = (key: string) => String(formData.get(key) ?? "").trim() || null;

  const { data: created, error } = await supabase
    .from("businesses")
    .insert({ user_id: user.id, is_default: false, business_name: name, sector: value("sector"), state: value("state") })
    .select("id")
    .single();
  if (error || !created) { console.error("createBusiness", error); return { error: "failed" }; }
  await setActiveBusiness(user.id, created.id);
  revalidatePath("/[locale]/dashboard", "layout");
  return {};
}

export async function deleteBusinessAction(businessId: string): Promise<BusinessActionState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "auth" };

  const { data: all } = await supabase.from("businesses").select("id").eq("user_id", user.id).order("created_at", { ascending: true });
  const rest = (all ?? []).filter((b) => b.id !== businessId);
  if (rest.length === 0 || rest.length === (all ?? []).length) return { error: "last" };

  const { error } = await supabase.from("businesses").delete().eq("id", businessId).eq("user_id", user.id);
  if (error) { console.error("deleteBusiness", error); return { error: "failed" }; }
  await setActiveBusiness(user.id, rest[0].id);
  revalidatePath("/[locale]/dashboard", "layout");
  return {};
}
