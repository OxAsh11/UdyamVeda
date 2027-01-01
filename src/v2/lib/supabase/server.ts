import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { cache } from 'react'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_V2_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(cookiesToSet) { try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } catch {} } } }
  )
}

// One auth lookup per request, shared by layout, page and components (getUser is a network call).
export const getUser = cache(async () => {
  const supabase = await createClient()
  return (await supabase.auth.getUser()).data.user
})
