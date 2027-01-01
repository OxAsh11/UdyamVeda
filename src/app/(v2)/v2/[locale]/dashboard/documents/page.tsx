import { getTranslations } from "next-intl/server";
import policy from "@/../v2/config/link-policy.json";
import { DocumentsManager, type DocumentRow } from "@/v2/components/dashboard/documents-manager";
import { cleanUrl } from "@/v2/lib/link-policy.mjs";
import { createClient, getUser } from "@/v2/lib/supabase/server";

export const metadata = { title: "Documents", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const t = await getTranslations("documents");
  const user = await getUser();
  const supabase = await createClient();
  const { data } = user
    ? await supabase.from("business_documents").select("id,title,url,category,note,created_at,compliance_item").eq("user_id", user.id).order("created_at", { ascending: false })
    : { data: [] };
  // Re-check on read so a host added to the blocklist later stops being linked.
  const items = ((data ?? []) as DocumentRow[]).filter(d => cleanUrl(d.url, policy));

  return (
    <div className="dashboard-content mx-auto max-w-[1500px] p-4 sm:p-5 md:p-8">
      <p className="dashboard-eyebrow text-xs font-semibold uppercase tracking-wide">{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-serif), ui-serif, serif" }}>{t("title")}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-sm" style={{ color: "var(--muted)" }}>{t("subtitle")}</p>
      <DocumentsManager items={items} />
    </div>
  );
}
