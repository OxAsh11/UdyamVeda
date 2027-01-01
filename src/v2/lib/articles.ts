import { unstable_cache } from "next/cache";
import { createClient as createPublicClient } from "@supabase/supabase-js";
import type { Article } from "./types";

const PAGE_SIZE = 12;

// Articles are public, so reads use a cookie-free anon client and are cached for 10 minutes (errors throw and are never cached).
const createClient = async () => createPublicClient(process.env.NEXT_PUBLIC_V2_SUPABASE_URL!, process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
const cached = <A extends unknown[], R>(key: string, fn: (...a: A) => Promise<R>) => unstable_cache(fn, [key], { revalidate: 600 });

type ArticleType = "guide" | "news";

const readPage = cached("articles-page-v1", async (type: ArticleType, safePage: number) => {
  const supabase = await createClient();
  const from = (safePage - 1) * PAGE_SIZE;
  const { data, error, count } = await supabase
    .from("articles")
    .select("*", { count: "exact" })
    .eq("type", type)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { items: (data as Article[]) ?? [], total: count ?? 0 };
});

export async function getPublishedArticles(type: ArticleType, page = 1) {
  const safePage = Math.max(1, Number(page) || 1);
  const empty = { items: [] as Article[], total: 0, page: safePage, totalPages: 1 };
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return empty;
  try {
    const { items, total } = await readPage(type, safePage);
    return { items, total, page: safePage, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  } catch (error) {
    console.error("articles query error", error instanceof Error ? error.message : error);
    return empty;
  }
}

const readBySlug = cached("article-slug-v1", async (slug: string, type: ArticleType | null) => {
  const supabase = await createClient();
  let q = supabase.from("articles").select("*").eq("slug", slug).eq("status", "published");
  if (type) q = q.eq("type", type);
  const { data, error } = await q.maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Article) ?? null;
});

async function bySlug(slug: string, type: ArticleType | null): Promise<Article | null> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return null;
  try {
    return await readBySlug(slug, type);
  } catch (error) {
    console.error("article query error", error instanceof Error ? error.message : error);
    return null;
  }
}

export const getArticleBySlug = (slug: string) => bySlug(slug, null);
export const getArticle = (slug: string) => bySlug(slug, "guide");

const readRelated = cached("articles-related-v1", async (currentId: string, limit: number) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("type", "guide")
    .eq("status", "published")
    .neq("id", currentId)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as Article[]) ?? [];
});

export async function getRelatedArticles(currentId: string, limit = 3): Promise<Article[]> {
  if (!process.env.NEXT_PUBLIC_V2_SUPABASE_URL || !process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY) return [];
  try {
    return await readRelated(currentId, limit);
  } catch (error) {
    console.error("related articles query error", error instanceof Error ? error.message : error);
    return [];
  }
}

export async function getPublishedGuideSlugs(): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_V2_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const { createClient: createPublicClient } = await import("@supabase/supabase-js");
  const supabase = createPublicClient(url, key);
  const { data, error } = await supabase
    .from("articles")
    .select("slug")
    .eq("type", "guide")
    .eq("status", "published");
  if (error) { console.error("guide slugs query error", error.message); return []; }
  return (data ?? []).map(row => row.slug).filter(Boolean);
}
