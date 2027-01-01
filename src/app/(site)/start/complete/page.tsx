import CompleteFlow from '@/components/start/CompleteFlow'
import { loadFounderResults } from '@/lib/founder/load-results'
import { createClient } from '@/lib/supabase/server'
import { decidingFactKeys } from '@/lib/start/next-screen'
import { loadStartBundle } from '@/lib/start/load-bundle'

export const dynamic = 'force-dynamic'

export default async function CompletePage() {
  const bundle = await loadStartBundle()
  if (!bundle) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center text-sm text-slate-500">
        We could not load the questions just now. Please try again in a moment.
      </div>
    )
  }

  // Stage 9 details are shown only when a live scheme waits on them. That
  // needs the signed-in founder's results; without an account there is
  // nothing to judge by, so the flow falls back to activity-gated details.
  let deciding: string[] | null = null
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const founder = await loadFounderResults(supabase, user.id)
      if (founder.status === 'ready') deciding = decidingFactKeys(founder.results)
    }
  } catch {
    deciding = null
  }

  return <CompleteFlow bundle={bundle} decidingFactKeys={deciding} />
}
