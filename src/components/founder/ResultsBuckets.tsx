import VerdictCard from '@/components/founder/VerdictCard'
import { t } from '@/lib/start/i18n'
import type { ResultsPayload } from '@/lib/opportunities/engine/results'
import type { Text } from '@/lib/start/types'
import type { TextKey as CopyKey } from '@/lib/start/i18n'

type Props = {
  results: ResultsPayload
  labels: Record<string, Text>
  answerWords: Record<string, Text>
}

function Bucket({ bucket, title, description, results, labels, answerWords }: {
  bucket: 'A' | 'B' | 'C'
  title: CopyKey
  description: CopyKey
  results: ResultsPayload
  labels: Record<string, Text>
  answerWords: Record<string, Text>
}) {
  const items = results.buckets[bucket]
  return (
    <section className="mt-6">
      <h3 className="text-sm font-extrabold text-slate-900">{t('en', title)} <span className="text-slate-400">({items.length})</span></h3>
      <p className="mt-0.5 text-xs text-slate-500">{t('en', description)}</p>
      {items.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-400">{t('en', 'nothingHere')}</p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {items.map(item => (
            <VerdictCard
              key={item.id}
              item={item}
              combination={results.combination}
              lang="en"
              labels={labels}
              answerWords={answerWords}
              detailHref={`/dashboard/schemes/${item.slug}`}
              answerHref={bucket === 'B' ? '/start/complete' : undefined}
            />
          ))}
        </div>
      )}
    </section>
  )
}

/** The bucketed verdicts live in the signed-in product, not in public onboarding. */
export default function ResultsBuckets({ results, labels, answerWords }: Props) {
  return (
    <div>
      <Bucket bucket="A" title="bucketA" description="bucketADesc" results={results} labels={labels} answerWords={answerWords} />
      <Bucket bucket="B" title="bucketB" description="bucketBDesc" results={results} labels={labels} answerWords={answerWords} />
      <Bucket bucket="C" title="bucketC" description="bucketCDesc" results={results} labels={labels} answerWords={answerWords} />

      <section className="mt-6">
        <h3 className="text-sm font-extrabold text-slate-900">{t('en', 'bucketD')} <span className="text-slate-400">({results.counts.D})</span></h3>
        <p className="mt-0.5 text-xs text-slate-500">{t('en', 'bucketDDesc')}</p>
        {results.counts.D > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">{t('en', 'showList')}</summary>
            <div className="mt-3 flex flex-col gap-3">
              {results.buckets.D.map(item => (
                <VerdictCard
                  key={item.id}
                  item={item}
                  combination={results.combination}
                  lang="en"
                  labels={labels}
                  answerWords={answerWords}
                  detailHref={`/dashboard/schemes/${item.slug}`}
                />
              ))}
            </div>
          </details>
        )}
      </section>
    </div>
  )
}
