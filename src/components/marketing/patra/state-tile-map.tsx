import Link from 'next/link'
import { STATE_GRID } from '@/lib/marketing/patra'

function shade(count: number): string {
  if (count === 0) return 'pt-tile-none'
  if (count < 10) return 'pt-tile-1'
  if (count < 50) return 'pt-tile-2'
  if (count < 100) return 'pt-tile-3'
  return 'pt-tile-4'
}

/**
 * Every state or UT as a square, roughly where it sits on the map.
 * `large`: shaded by guide count and linked to the state's hub.
 * `mini`: lights one state (or all, for India-wide schemes).
 */
export function StateTileMap(props:
  | { size: 'large'; counts: Map<string, number>; hrefFor: (label: string) => string | null }
  | { size: 'mini'; highlight: string | 'all' }) {
  if (props.size === 'mini') {
    const lit = (label: string) => props.highlight === 'all' || props.highlight === label
    const name = props.highlight === 'all' ? 'every state and UT' : props.highlight
    return (
      <div className="pt-tilemap pt-tilemap-mini" role="img" aria-label={`Map: applies in ${name}`}>
        {STATE_GRID.map(square => (
          <span key={square.code} data-lit={lit(square.label) ? 'yes' : undefined} className={lit(square.label) ? 'pt-tile-lit' : undefined} style={{ gridColumn: square.col + 1, gridRow: square.row + 1 }} />
        ))}
      </div>
    )
  }
  return (
    <div className="pt-tilemap">
      {STATE_GRID.map(square => {
        const count = props.counts.get(square.label) ?? 0
        const href = count > 0 ? props.hrefFor(square.label) : null
        const label = `${square.label}: ${count === 0 ? 'no guides yet' : `${count} guide${count === 1 ? '' : 's'}`}`
        const style = { gridColumn: square.col + 1, gridRow: square.row + 1 }
        return href
          ? <Link key={square.code} href={href} className={shade(count)} style={style} title={label} aria-label={label}>{square.code}</Link>
          : <span key={square.code} className={shade(count)} style={style} title={label} aria-label={label}>{square.code}</span>
      })}
    </div>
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
