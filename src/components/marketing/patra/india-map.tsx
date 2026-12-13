import { INDIA_MAP } from '@/lib/marketing/india-map'
import { CATEGORY_SHORT, STATES, type StateStat } from '@/lib/marketing/patra'
import { MapTooltip } from './map-tooltip'

const LABEL = new Map(STATES.map(state => [state.code, state.label]))
const CODE = new Map(STATES.map(state => [state.label, state.code]))
const DISPUTED = 'Area the Survey of India lists as under inter-state dispute'

function shade(count: number): string {
  if (count === 0) return 'pt-tile-none'
  if (count < 10) return 'pt-tile-1'
  if (count < 50) return 'pt-tile-2'
  if (count < 100) return 'pt-tile-3'
  return 'pt-tile-4'
}

const guides = (count: number) => `${count} guide${count === 1 ? '' : 's'}`
const mix = (stat: StateStat | undefined) =>
  (stat?.byType ?? []).slice(0, 3).map(type => `${CATEGORY_SHORT[type.key] ?? type.key} ${type.count}`).join(' · ')

/**
 * Map of India by state, from Survey of India boundaries.
 * `large`: shaded by guide count, each state linked to its hub, with a hover
 * label (guides and their top types). Tiny UTs get a dot that carries the link.
 * `mini`: lights one state, or every state for an India-wide scheme.
 */
export function IndiaMap(props:
  | { size: 'large'; stats: Map<string, StateStat>; hrefFor: (label: string) => string | null }
  | { size: 'mini'; highlight: string | 'all' }) {
  const viewBox = `0 0 ${INDIA_MAP.width} ${INDIA_MAP.height}`

  if (props.size === 'mini') {
    const target = props.highlight === 'all' ? null : CODE.get(props.highlight)
    const lit = (code: string) => code !== 'XX' && (props.highlight === 'all' || code === target)
    const name = props.highlight === 'all' ? 'every state and UT' : props.highlight
    const dot = target ? INDIA_MAP.markers[target] : undefined
    return (
      <svg className="pt-map pt-map-mini" viewBox={viewBox} role="img" aria-label={`Map of India: applies in ${name}`}>
        {INDIA_MAP.shapes.map(shape => (
          <path key={shape.code} d={shape.d} className={lit(shape.code) ? 'pt-map-lit' : undefined} data-lit={lit(shape.code) ? 'yes' : undefined} />
        ))}
        {dot && <circle cx={dot[0]} cy={dot[1]} r={14} className="pt-map-lit" data-lit="yes" />}
      </svg>
    )
  }

  const { stats, hrefFor } = props
  const describe = (code: string) => {
    const label = LABEL.get(code) ?? code
    const stat = stats.get(label)
    const count = stat?.total ?? 0
    const href = count > 0 ? hrefFor(label) : null
    return { label, stat, count, href, summary: `${label}: ${count === 0 ? 'no guides yet' : guides(count)}` }
  }
  const linkProps = (state: ReturnType<typeof describe>) => ({
    href: state.href ?? undefined,
    'aria-label': state.summary,
    'data-name': state.label,
    'data-total': guides(state.count),
    'data-mix': mix(state.stat),
  })

  return (
    <figure className="pt-map-figure">
      <svg className="pt-map" viewBox={viewBox} role="group" aria-label="Map of India: guides by state">
        {INDIA_MAP.shapes.map(shape => {
          if (shape.code === 'XX') return <path key="XX" d={shape.d} className="pt-map-disputed"><title>{DISPUTED}</title></path>
          const state = describe(shape.code)
          // A tiny UT's dot carries its link, so its outline stays plain.
          if (!state.href || INDIA_MAP.markers[shape.code]) {
            return <path key={shape.code} d={shape.d} className={shade(state.count)}><title>{state.summary}</title></path>
          }
          return <a key={shape.code} {...linkProps(state)}><path d={shape.d} className={shade(state.count)} /></a>
        })}
        {Object.entries(INDIA_MAP.markers).map(([code, [x, y]]) => {
          const state = describe(code)
          const dot = (
            <>
              <circle cx={x} cy={y} r={7} className={`pt-map-dot ${shade(state.count)}`} />
              <text x={x + 10} y={y + 4} className="pt-map-dot-label">{code}</text>
            </>
          )
          return state.href
            ? <a key={code} {...linkProps(state)}>{dot}</a>
            : <g key={code}><title>{state.summary}</title>{dot}</g>
        })}
      </svg>
      <MapTooltip />
      <figcaption className="pt-map-credit">State boundaries: Survey of India</figcaption>
    </figure>
  )
}

export function StateMapLegend() {
  return (
    <div className="pt-legend">
      <span><i className="pt-tile-1" />1–9</span>
      <span><i className="pt-tile-2" />10–49</span>
      <span><i className="pt-tile-3" />50–99</span>
      <span><i className="pt-tile-4" />100+</span>
      <span><i className="pt-tile-none" />none yet</span>
    </div>
  )
}
