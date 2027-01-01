import { redirect } from "@/v2/nav/server";
export default async function SchemesRedirect({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) { if (typeof v === "string" && v) qs.set(k, v); }
  const q = qs.toString();
  redirect(q ? `/?${q}` : "/");
}
