import type { SupabaseClient } from "@supabase/supabase-js";
import type { Business, Profile, Question } from "./types";

export type OnboardingAnswers = Partial<
  Pick<
    Business,
    | "business_name"
    | "sector"
    | "stage"
    | "state"
    | "district"
    | "founder_type"
    | "initial_capital"
    | "employee_count"
    | "intent"
    | "has_gst"
    | "has_udyam"
  > & { looking_for?: string[] | string | null }
>;

export async function getQuestions(supabase: SupabaseClient): Promise<Question[]> {
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Question[]) ?? [];
}

export async function getProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Profile) ?? null;
}

/** The business the app reads from: profiles.active_business_id, else the default one. */
async function resolveTargetBusinessId(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const { data: profile } = await supabase.from("profiles").select("active_business_id").eq("id", userId).maybeSingle();
  if (profile?.active_business_id) return profile.active_business_id as string;
  const { data: fallback, error } = await supabase.from("businesses").select("id").eq("user_id", userId).eq("is_default", true).maybeSingle();
  if (error) throw new Error(error.message);
  return (fallback?.id as string | undefined) ?? null;
}

export async function saveBusinessAnswers(
  supabase: SupabaseClient,
  userId: string,
  answers: OnboardingAnswers
): Promise<void> {
  const targetId = await resolveTargetBusinessId(supabase, userId);

  const payload = { ...answers, updated_at: new Date().toISOString() } as Record<string, unknown>;
  delete payload.looking_for;

  if (targetId) {
    const { error } = await supabase
      .from("businesses")
      .update(payload)
      .eq("id", targetId)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return;
  }

  const { data: created, error } = await supabase
    .from("businesses")
    .insert({ user_id: userId, is_default: true, ...payload })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ active_business_id: created.id, updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (profileError) throw new Error(profileError.message);
}

export async function markOnboardingDone(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const targetId = await resolveTargetBusinessId(supabase, userId);
  if (!targetId) return;
  const { error } = await supabase
    .from("businesses")
    .update({ onboarding_done: true, updated_at: new Date().toISOString() })
    .eq("id", targetId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}
