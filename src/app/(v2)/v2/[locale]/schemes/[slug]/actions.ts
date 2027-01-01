"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/v2/lib/supabase/server";

export async function toggleSave(schemeId: string, currentlySaved: boolean): Promise<boolean> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  if (currentlySaved) {
    const { error } = await supabase
      .from("saved_schemes")
      .delete()
      .eq("user_id", user.id)
      .eq("scheme_id", schemeId);
    if (error) return false;
  } else {
    const { data: profile } = await supabase
      .from("profiles")
      .select("active_business_id")
      .eq("id", user.id)
      .maybeSingle();
    const businessId = profile?.active_business_id ?? null;
    const { error } = await supabase
      .from("saved_schemes")
      .insert({ user_id: user.id, scheme_id: schemeId, business_id: businessId });
    if (error) return false;
  }
  revalidatePath("/dashboard");
  return true;
}
