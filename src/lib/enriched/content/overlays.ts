import type { GuideContentOverlay, GuideContentOverlayMap } from './schema'
import type { EnrichedGuide } from '../pilot-guides'
import batchP01 from './batch-p01.json'
import batchG01 from './batch-g-01.json'
import batchG02 from './batch-g-02.json'
import batchG03 from './batch-g-03.json'
import batchG04 from './batch-g-04.json'
import batchG05 from './batch-g-05.json'
import batchG06 from './batch-g-06.json'
import batchG07 from './batch-g-07.json'
import batchG08 from './batch-g-08.json'
import batchG09 from './batch-g-09.json'
import batchG10 from './batch-g-10.json'
import batchG11 from './batch-g-11.json'
import batchG12 from './batch-g-12.json'
import batchG13 from './batch-g-13.json'
import batchG14 from './batch-g-14.json'
import batchG15 from './batch-g-15.json'
import batchG16 from './batch-g-16.json'
import batchG17 from './batch-g-17.json'
import batchG18 from './batch-g-18.json'
import batchG19 from './batch-g-19.json'
import batchG20 from './batch-g-20.json'
import batchG21 from './batch-g-21.json'
import batchG22 from './batch-g-22.json'
import batchG23 from './batch-g-23.json'
import batchG24 from './batch-g-24.json'
import batchG25 from './batch-g-25.json'
import batchG26 from './batch-g-26.json'
import batchG27 from './batch-g-27.json'
import batchG28 from './batch-g-28.json'
import batchG29 from './batch-g-29.json'
import batchG30 from './batch-g-30.json'
import batchG31 from './batch-g-31.json'
import batchG32 from './batch-g-32.json'
import batchG33 from './batch-g-33.json'
import batchR01 from './batch-r-01.json'
import batchR02 from './batch-r-02.json'
import batchR03 from './batch-r-03.json'
import batchR04 from './batch-r-04.json'
import batchR05 from './batch-r-05.json'
import batchR06 from './batch-r-06.json'
import batchR07 from './batch-r-07.json'

// Batch overlay JSON files are imported statically here as they are created.
// Keep this list ordered by batch number; first matching key wins (should be unique).
const BATCH_OVERLAYS: GuideContentOverlayMap[] = [
  batchP01 as GuideContentOverlayMap,
  batchG01 as GuideContentOverlayMap,
  batchG02 as GuideContentOverlayMap,
  batchG03 as GuideContentOverlayMap,
  batchG04 as GuideContentOverlayMap,
  batchG05 as GuideContentOverlayMap,
  batchG06 as GuideContentOverlayMap,
  batchG07 as GuideContentOverlayMap,
  batchG08 as GuideContentOverlayMap,
  batchG09 as GuideContentOverlayMap,
  batchG10 as GuideContentOverlayMap,
  batchG11 as GuideContentOverlayMap,
  batchG12 as GuideContentOverlayMap,
  batchG13 as GuideContentOverlayMap,
  batchG14 as GuideContentOverlayMap,
  batchG15 as GuideContentOverlayMap,
  batchG16 as GuideContentOverlayMap,
  batchG17 as GuideContentOverlayMap,
  batchG18 as GuideContentOverlayMap,
  batchG19 as GuideContentOverlayMap,
  batchG20 as GuideContentOverlayMap,
  batchG21 as GuideContentOverlayMap,
  batchG22 as GuideContentOverlayMap,
  batchG23 as GuideContentOverlayMap,
  batchG24 as GuideContentOverlayMap,
  batchG25 as GuideContentOverlayMap,
  batchG26 as GuideContentOverlayMap,
  batchG27 as GuideContentOverlayMap,
  batchG28 as GuideContentOverlayMap,
  batchG29 as GuideContentOverlayMap,
  batchG30 as GuideContentOverlayMap,
  batchG31 as GuideContentOverlayMap,
  batchG32 as GuideContentOverlayMap,
  batchG33 as GuideContentOverlayMap,
  batchR01 as GuideContentOverlayMap,
  batchR02 as GuideContentOverlayMap,
  batchR03 as GuideContentOverlayMap,
  batchR04 as GuideContentOverlayMap,
  batchR05 as GuideContentOverlayMap,
  batchR06 as GuideContentOverlayMap,
  batchR07 as GuideContentOverlayMap,
]

const MERGED: GuideContentOverlayMap = Object.assign({}, ...BATCH_OVERLAYS)

function guideCanonicalPath(guide: Pick<EnrichedGuide, 'scopeSlug' | 'authoritySlug' | 'pathSlug'>): string {
  return `/schemes/${guide.scopeSlug}/${guide.authoritySlug}/${guide.pathSlug}`
}

export function getOverlayForGuide(guide: EnrichedGuide): GuideContentOverlay | undefined {
  return MERGED[guideCanonicalPath(guide)]
}

export function getOverlayForPath(canonicalPath: string): GuideContentOverlay | undefined {
  return MERGED[canonicalPath]
}

export function getAllOverlays(): GuideContentOverlayMap {
  return MERGED
}

export function overlayCount(): number {
  return Object.keys(MERGED).length
}

