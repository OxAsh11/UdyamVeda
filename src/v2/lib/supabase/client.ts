import { createBrowserClient } from '@supabase/ssr'
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_V2_SUPABASE_URL!, process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY!)
}
