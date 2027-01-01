"use server";

import { revalidatePath } from "next/cache";
import policy from "@/../v2/config/link-policy.json";
import { COMPLIANCE_ITEMS } from "@/v2/lib/constants";
import { parseDocumentInput } from "@/v2/lib/documents.mjs";
import { createClient, getUser } from "@/v2/lib/supabase/server";

export type AddDocumentState = { error?: "title" | "url" | "category" | "note" | "item" | "save" | "auth"; ok?: boolean };

const ITEM_IDS = COMPLIANCE_ITEMS.map((i) => i.id);

/** Tick or untick one checklist item on a business the user owns. */
async function setChecklistItem(businessId: string, userId: string, itemId: string, checked: boolean) {
  const supabase = await createClient();
  const { data: b } = await supabase.from("businesses").select("compliance_done").eq("id", businessId).eq("user_id", userId).maybeSingle();
  if (!b) return;
  const current = (b.compliance_done as string[] | null) ?? [];
  const next = checked ? (current.includes(itemId) ? current : [...current, itemId]) : current.filter((id) => id !== itemId);
  if (next.length === current.length) return;
  await supabase.from("businesses").update({ compliance_done: next, updated_at: new Date().toISOString() }).eq("id", businessId).eq("user_id", userId);
  revalidatePath("/dashboard/compliance");
  revalidatePath("/dashboard");
}

export async function addDocument(_prev: AddDocumentState, formData: FormData): Promise<AddDocumentState> {
  const user = await getUser();
  if (!user) return { error: "auth" };
  const parsed = parseDocumentInput(
    { title: formData.get("title"), url: formData.get("url"), category: formData.get("category"), note: formData.get("note"), compliance_item: formData.get("compliance_item") },
    policy,
    ITEM_IDS,
  );
  if (!parsed.ok) return { error: parsed.error as AddDocumentState["error"] };
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("active_business_id").eq("id", user.id).maybeSingle();
  const businessId = profile?.active_business_id ?? null;
  const { error } = await supabase.from("business_documents").insert({ ...parsed.value, user_id: user.id, business_id: businessId });
  if (error) return { error: "save" };
  const item = parsed.value?.compliance_item;
  if (businessId && item) await setChecklistItem(businessId, user.id, item, true);
  revalidatePath("/dashboard/documents");
  return { ok: true };
}

export async function deleteDocument(id: string): Promise<boolean> {
  const user = await getUser();
  if (!user) return false;
  const supabase = await createClient();
  const { data: doc } = await supabase.from("business_documents").select("business_id, compliance_item").eq("id", id).eq("user_id", user.id).maybeSingle();
  const { error } = await supabase.from("business_documents").delete().eq("id", id).eq("user_id", user.id);
  if (error) return false;
  if (doc?.business_id && doc.compliance_item) {
    // Untick only when no other document still backs this item.
    const { count } = await supabase.from("business_documents").select("id", { count: "exact", head: true })
      .eq("business_id", doc.business_id).eq("compliance_item", doc.compliance_item);
    if (!count) await setChecklistItem(doc.business_id, user.id, doc.compliance_item, false);
  }
  revalidatePath("/dashboard/documents");
  return true;
}
