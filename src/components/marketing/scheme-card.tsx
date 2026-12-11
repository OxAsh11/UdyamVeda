import Link from 'next/link'
import { Clock3, Landmark } from 'lucide-react'
import { BENEFIT_TYPE_LABELS, OPPORTUNITY_GROUPS, opportunityGroup } from '@/lib/opportunities/taxonomy'
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { humanize } from '@/lib/opportunities/display'
import type { OpportunitySummary } from '@/lib/opportunities/types'
import { guideDescription, guidePath, type EnrichedGuide } from '@/lib/enriched/guides'

export function statusBadge(status: OpportunitySummary['status']) {
  if (status === 'active') return { label: 'Open', tone: 'open' }
  if (status === 'upcoming') return { label: 'Upcoming', tone: 'upcoming' }
  if (status === 'paused') return { label: 'Paused', tone: 'upcoming' }
  if (status === 'pending_renewal') return { label: 'Renewal awaited', tone: 'upcoming' }
  if (status === 'closed') return { label: 'Closed', tone: 'closed' }
  return { label: status.replace('_', ' '), tone: 'other' }
}

// Some records hold a full sentence in `deadline`; a card tag needs a short label.
function shortDeadline(deadline: string) {
  if (deadline === 'rolling') return 'Rolling'
  return deadline.length > 36 ? 'See window details' : deadline
}

export function SchemeCard({ record }: { record: OpportunitySummary }) {
  const badge = statusBadge(record.status)
  return (
    <article className={`vv-resource-card vv-scheme-card vv-scheme-${badge.tone}`}>
      <div className="vv-resource-card-top">
        <span className="vv-card-type">{OPPORTUNITY_GROUPS[opportunityGroup(record.category)]}</span>
        <span className={`vv-scheme-badge vv-scheme-badge-${badge.tone}`}>{badge.label}</span>
      </div>
      <Link href={schemeCanonicalPath(record)} className="vv-card-title">{record.shortName ?? record.name}</Link>
      <p className="vv-card-summary">{record.benefitLabel || record.description}</p>
      <div className="vv-card-tags">
        <span>{BENEFIT_TYPE_LABELS[record.benefitType] ?? humanize(record.benefitType)}</span>
        {record.deadline && record.status === 'active' && <span title={record.deadline}><Clock3 size={11} style={{ display: 'inline', marginRight: 4 }} />{shortDeadline(record.deadline)}</span>}
      </div>
      <div className="vv-card-meta">
        <span><Landmark size={13} /> {record.authority}</span>
      </div>
      <div className="vv-card-source">
        <span className="vv-source-dot" />
        {record.verificationStatus === 'verified' || record.verificationStatus === 'in_review'
          ? `Source-linked · ${record.sourceLabel}`
          : record.sourceLabel}
      </div>
    </article>
  )
}

export function GuideCard({ guide }: { guide: EnrichedGuide }) {
  return (
    <article className='vv-resource-card vv-scheme-card vv-scheme-open'>
      <div className='vv-resource-card-top'>
        <span className='vv-card-type'>{guide.categoryLabel}</span>
        <span className='vv-scheme-badge vv-scheme-badge-open'>In-depth guide</span>
      </div>
      <Link href={guidePath(guide)} className='vv-card-title'>{guide.shortName}</Link>
      <p className='vv-card-summary'>{guideDescription(guide)}</p>
      <div className='vv-card-tags'>
        <span>{guide.applicationMode}</span>
        <span>{guide.scopeLabel}</span>
      </div>
      <div className='vv-card-meta'>
        <span><Landmark size={13} /> {guide.authorityLabel}</span>
      </div>
      <div className='vv-card-source'>
        <span className='vv-source-dot' />
        Explained from official source listing
      </div>
    </article>
  )
}

