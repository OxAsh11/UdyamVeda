"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/v2/lib/supabase/server";
import type { ApplicationStatus } from "@/v2/lib/types";

const STATUSES: ApplicationStatus[] = ["started", "submitted", "approved", "rejected"];

async function currentUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export async function toggleTask(taskId: string, done: boolean): Promise<boolean> {
  const { supabase, userId } = await currentUserId();
  if (!userId) return false;
  const { data: task } = await supabase
    .from("application_tasks")
    .select("application_id, applications!inner(user_id)")
    .eq("id", taskId)
    .maybeSingle();
  const owner = task as unknown as { applications?: { user_id: string } } | null;
  if (!owner?.applications || owner.applications.user_id !== userId) return false;
  const { error } = await supabase
    .from("application_tasks")
    .update({ done })
    .eq("id", taskId);
  if (error) return false;
  return true;
}

export async function updateStatus(applicationId: string, status: string): Promise<boolean> {
  if (!STATUSES.includes(status as ApplicationStatus)) return false;
  const { supabase, userId } = await currentUserId();
  if (!userId) return false;
  const { error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", applicationId)
    .eq("user_id", userId);
  if (error) return false;
  revalidatePath("/dashboard/applications");
  revalidatePath("/dashboard/applications/" + applicationId);
  return true;
}

export async function saveNotes(applicationId: string, notes: string): Promise<boolean> {
  const { supabase, userId } = await currentUserId();
  if (!userId) return false;
  const { error } = await supabase
    .from("applications")
    .update({ notes })
    .eq("id", applicationId)
    .eq("user_id", userId);
  return !error;
}

export async function createApplicationAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_business_id")
    .eq("id", user.id)
    .maybeSingle();
  // Name and portal link come from the scheme record, never from the submitted form.
  const slug = String(formData.get("scheme_slug") ?? "");
  const { getSchemeBySlug } = await import("@/v2/lib/schemes");
  const scheme = slug ? await getSchemeBySlug(slug) : null;
  if (!scheme) return;
  const { createApplication } = await import("@/v2/lib/applications");
  const id = await createApplication(user.id, {
    scheme_name: scheme.name,
    scheme_slug: scheme.slug,
    official_url: scheme.apply_url || scheme.official_url || null,
  }, profile?.active_business_id ?? null);
  if (!id) return;
  revalidatePath("/dashboard/applications");
  const { redirect } = await import("next/navigation");
  redirect("/dashboard/applications/" + id);
}
