import { createClient } from "@/v2/lib/supabase/server";
import { safeExternalUrl } from "@/v2/lib/safe-links";
import type { Application, ApplicationWithTasks } from "./types";

const GENERIC_TASKS = [
  "tasks.identity",
  "tasks.eligibility",
  "tasks.form",
  "tasks.upload",
  "tasks.submit",
  "tasks.reference",
] as const;

function taskSeeds(slug: string | null | undefined) {
  const value = (slug ?? "").toLowerCase();
  if (value.includes("startup") || value.includes("standup")) {
    return [
      "tasks.dpiit",
      "tasks.docs",
      "tasks.registerStartup",
      "tasks.submitRecognition",
      "tasks.proof",
      "tasks.reference",
    ];
  }
  if (value.includes("udyam") || value.includes("msme")) {
    return [
      "tasks.aadhaar",
      "tasks.classification",
      "tasks.registerUdyam",
      "tasks.businessProof",
      "tasks.submit",
      "tasks.udyamNumber",
    ];
  }
  if (value.includes("loan") || value.includes("credit")) {
    return [
      "tasks.identity",
      "tasks.credit",
      "tasks.statements",
      "tasks.loanForm",
      "Submit on the official portal",
      "Note application reference number",
    ];
  }
  return [...GENERIC_TASKS];
}

export async function getApplications(userId: string): Promise<Application[]> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) { console.error("applications query error", error.message); return []; }
  return ((data as Application[]) ?? []).map(app => ({ ...app, official_url: safeExternalUrl(app.official_url) }));
}

export async function getApplication(id: string, userId: string): Promise<ApplicationWithTasks | null> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*, application_tasks(*)")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) { console.error("application query error", error.message); return null; }
  if (!data) return null;
  const row = data as Application & { application_tasks?: ApplicationWithTasks["tasks"] };
  return { ...row, official_url: safeExternalUrl(row.official_url), tasks: [...(row.application_tasks ?? [])].sort((a, b) => a.sort_order - b.sort_order) };
}

export async function createApplication(userId: string, input: { scheme_name: string; scheme_slug?: string | null; official_url?: string | null }, businessId?: string | null): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return null;
  const supabase = await createClient();
  const { data: app, error: appError } = await supabase
    .from("applications")
    .insert({
      user_id: userId,
      ...(businessId ? { business_id: businessId } : {}),
      scheme_name: input.scheme_name,
      scheme_slug: input.scheme_slug ?? null,
      official_url: input.official_url ?? null,
    })
    .select("id")
    .single();
  if (appError || !app) { console.error("create application error", appError?.message); return null; }

  const tasks = taskSeeds(input.scheme_slug).map((label, index) => ({
    application_id: app.id,
    label: "applications." + label,
    sort_order: index,
  }));
  const { error: tasksError } = await supabase.from("application_tasks").insert(tasks);
  if (tasksError) { console.error("seed tasks error", tasksError.message); return null; }
  return app.id;
}
