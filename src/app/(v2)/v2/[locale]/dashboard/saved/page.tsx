import { createClient } from "@/v2/lib/supabase/server";
import { SavedSchemesList } from "@/v2/components/schemes/saved-schemes-list";
import type { Scheme } from "@/v2/lib/types";

export const metadata = { title: "Saved schemes | UdyamVeda" };
export const dynamic = "force-dynamic";

export default async function SavedSchemesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = user
    ? await supabase.from("saved_schemes").select("schemes(*)").eq("user_id", user.id).order("saved_at", { ascending: false })
    : { data: [] as unknown[] };
  const items = ((data ?? []) as Array<{ schemes: Scheme | null }>)
    .map((row) => row.schemes)
    .filter((s): s is Scheme => Boolean(s));

  return (
    <div className="dashboard-content mx-auto max-w-[1500px] p-4 sm:p-5 md:p-8">
      <SavedSchemesList initialItems={items} />
    </div>
  );
}
