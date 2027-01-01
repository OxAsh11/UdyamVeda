import { cache } from "react";
import { createClient } from "@/v2/lib/supabase/server";
import type { Business } from "./types";

export const getActiveBusiness = cache(async (userId: string): Promise<Business | null> => {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_business_id")
    .eq("id", userId)
    .maybeSingle();

  if (profile?.active_business_id) {
    const { data: active } = await supabase
      .from("businesses")
      .select("*")
      .eq("id", profile.active_business_id)
      .maybeSingle();
    if (active) return active as Business;
  }

  const { data: fallback } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (fallback as Business | null) ?? null;
});

export async function getBusinesses(userId: string): Promise<Business[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Business[]) ?? [];
}

export async function setActiveBusiness(userId: string, businessId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ active_business_id: businessId, updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) throw new Error(error.message);
}

export async function createBusiness(userId: string, data: Partial<Business>): Promise<Business | null> {
  const supabase = await createClient();
  const { data: created, error } = await supabase
    .from("businesses")
    .insert({ user_id: userId, ...data, is_default: false })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return (created as Business) ?? null;
}

export async function updateBusiness(id: string, userId: string, data: Partial<Business>): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("businesses")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}
