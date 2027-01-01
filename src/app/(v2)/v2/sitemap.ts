import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = [{ url: `${base}/v2/en`, changeFrequency: "daily" as const, priority: 1 }];
  const url = process.env.NEXT_PUBLIC_V2_SUPABASE_URL; const key = process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY;
  if (!url || !key) return staticRoutes;
  const sb = createClient(url, key);
  const { data } = await sb.from("schemes").select("slug, updated_at").eq("is_published", true).limit(5000);
  const items = (data ?? []).map((s: { slug: string; updated_at: string }) => ({ url: `${base}/v2/en/schemes/${s.slug}`, lastModified: s.updated_at, changeFrequency: "weekly" as const, priority: 0.8 }));
  return [...staticRoutes, ...items];
}
