import { categoryArt, type CategoryArtKey } from '@/lib/marketing/patra'

// Placeholder drawings, one per category, in one ink-line style.
// An illustrator replaces these; the slot, size and colour rules stay.
const INK = { stroke: '#1D1B17', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const PAPER = '#FBF8F1'

function Drawing({ art, fill }: { art: CategoryArtKey; fill: string }) {
  switch (art) {
    case 'tech':
      return <><rect x="18" y="18" width="28" height="28" rx="3" fill={fill} {...INK} /><rect x="26" y="26" width="12" height="12" fill={PAPER} {...INK} /><path d="M24 12v6M32 12v6M40 12v6M24 46v6M32 46v6M40 46v6M12 24h6M12 32h6M12 40h6M46 24h6M46 32h6M46 40h6" {...INK} /></>
    case 'loans':
      return <><ellipse cx="32" cy="44" rx="16" ry="5" fill={fill} {...INK} /><path d="M16 44v-6M48 44v-6" {...INK} /><ellipse cx="32" cy="38" rx="16" ry="5" fill={fill} {...INK} /><path d="M16 38v-6M48 38v-6" {...INK} /><ellipse cx="32" cy="32" rx="16" ry="5" fill={fill} {...INK} /><path d="M28 22h8M32 14v16" {...INK} /></>
    case 'subsidy':
      return <><path d="M12 30l18-18h20v20L32 50z" fill={fill} {...INK} /><circle cx="42" cy="20" r="3" fill={PAPER} {...INK} /><path d="M25 37l10-10" {...INK} /><circle cx="26" cy="28" r="2" fill="#1D1B17" /><circle cx="34" cy="36" r="2" fill="#1D1B17" /></>
    case 'market':
      return <><rect x="14" y="28" width="36" height="22" fill={PAPER} {...INK} /><path d="M10 28l6-14h32l6 14z" fill={fill} {...INK} /><rect x="26" y="36" width="12" height="14" fill={fill} {...INK} /></>
    case 'skills':
      return <><path d="M32 20c-6-5-13-5-20-4v30c7-1 14-1 20 4z" fill={fill} {...INK} /><path d="M32 20c6-5 13-5 20-4v30c-7-1-14-1-20 4z" fill={PAPER} {...INK} /><path d="M38 26h8M38 32h8" {...INK} /></>
    case 'grant':
      return <><path d="M24 36l-6 16 8-3 4 7 4-14M40 36l6 16-8-3-4 7-4-14" fill={fill} {...INK} /><circle cx="32" cy="26" r="14" fill={fill} {...INK} /><circle cx="32" cy="26" r="7" fill={PAPER} {...INK} /></>
    case 'incub':
      return <><path d="M20 40h24l-4 14H24z" fill={fill} {...INK} /><path d="M32 40V22" {...INK} /><path d="M32 30c-8 0-12-5-12-12 8 0 12 5 12 12zM32 24c0-7 4-12 12-12 0 7-4 12-12 12z" fill={PAPER} {...INK} /></>
    case 'tax':
      return <><path d="M18 10h28v44l-5-4-5 4-4-4-4 4-5-4-5 4z" fill={PAPER} {...INK} /><path d="M24 20h16M24 27h16M24 34h8" {...INK} /><circle cx="38" cy="40" r="5" fill={fill} {...INK} /></>
    case 'reg':
    default:
      return <><rect x="16" y="10" width="28" height="38" rx="2" fill={PAPER} {...INK} /><path d="M22 20h16M22 26h16M22 32h10" {...INK} /><circle cx="42" cy="44" r="9" fill={fill} {...INK} /><path d="M38 44l3 3 5-6" {...INK} /></>
  }
}

export function CategoryArt({ categoryKey, size = 52 }: { categoryKey: string | undefined; size?: number }) {
  const art = categoryArt(categoryKey)
  return (
    <svg className="pt-art" aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Drawing art={art.key} fill={art.tint} />
    </svg>
  )
}
