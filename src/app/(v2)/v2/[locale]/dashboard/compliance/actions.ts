"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/v2/lib/supabase/server";

export async function toggleCompliance(businessId: string, itemId: string, checked: boolean): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, compliance_done")
    .eq("id", businessId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!business) throw new Error("Not found");

  const current = ((business.compliance_done as string[] | null) ?? []);
  const next = checked
    ? (current.includes(itemId) ? current : [...current, itemId])
    : current.filter((id) => id !== itemId);

  const { error } = await supabase
    .from("businesses")
    .update({ compliance_done: next, updated_at: new Date().toISOString() })
    .eq("id", businessId)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/compliance");
  revalidatePath("/dashboard");
}
