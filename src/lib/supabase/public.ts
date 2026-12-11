import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Cookie-free Supabase client for PUBLIC, read-only catalog pages.
 *
 * Why this exists: `@/lib/supabase/server` calls `cookies()`, and in the App
 * Router any page touching a request-time API is opted into dynamic
 * rendering ("cookies is a Request-time API ... will opt a route into
 * dynamic rendering" — Next.js 16 docs). That made every public scheme,
 * guide, hub and category URL render per request and ship
 * `private, no-cache, no-store`, so neither the CDN nor a crawler could ever
 * reuse a response, and `export const revalidate` was dead code.
 *
 * This client reads with the anon key and no session, so public routes stay
 * prerenderable and ISR works. RLS already scopes anon to published rows
 * (policies "published opportunities are public",
 * "published opportunity versions are public"), which is exactly the public
 * view — so output is unchanged for anonymous visitors and bots.
 *
 * Never use this for anything user-specific or for writes.
 */
export function createPublicReadClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error('Supabase public credentials are not configured')
  }

  return createSupabaseClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
