import type { Metadata } from 'next'

const siteHost = process.env.NEXT_PUBLIC_SITE_HOST || 'udyamveda.in'

export const SITE_URL: string = (process.env.NEXT_PUBLIC_SITE_URL || `https://${siteHost}`).replace(/\/$/, '')
export const SITE_NAME = 'Udyam Veda'
export const SITE_DESCRIPTION =
  'Find government schemes, loans, subsidies and grants your Indian business may qualify for — each linked to its official source, with the date it was last checked.'
export const SITE_TITLE = 'Udyam Veda — government schemes for Indian businesses, source-linked'

/**
 * Thin editorial and collection pages (~150-200 words each: /blogs, /news,
 * /insights, /resources and its articles, /government, /sectors/fisheries)
 * are kept out of the index until they carry real depth. Google judges a
 * site partly by its weakest indexed pages. Flip to true once each section
 * has substantive content; sitemap.ts reads the same list.
 */
export const INDEX_THIN_COLLECTIONS = false
export const THIN_COLLECTION_PATHS = ['/blogs', '/news', '/insights', '/resources', '/government', '/sectors/fisheries'] as const

export function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Meta descriptions over ~170 chars get truncated by search engines; clip at a word boundary. */
export function metaDescription(text: string | null | undefined, fallback = SITE_DESCRIPTION): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!clean) return fallback
  if (clean.length <= 170) return clean
  const clipped = clean.slice(0, 170)
  return `${clipped.slice(0, clipped.lastIndexOf(' ') > 0 ? clipped.lastIndexOf(' ') : 170).trim()}…`
}

type PageMetadataInput = {
  title: string
  description?: string | null
  /** Canonical path, e.g. `/schemes/pmegp`. Always site-relative. */
  path: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  noindex?: boolean
}

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  modifiedTime,
  noindex = false,
}: PageMetadataInput): Metadata {
  const descriptionText = metaDescription(description)
  const cleanTitle = title.replace(/\s+/g, ' ').trim()
  const fullTitle = path === '/' ? cleanTitle : `${cleanTitle} · ${SITE_NAME}`
  return {
    title: cleanTitle,
    description: descriptionText,
    alternates: { canonical: path },
    robots: noindex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
        },
    openGraph: {
      title: fullTitle,
      description: descriptionText,
      url: absoluteUrl(path),
      siteName: SITE_NAME,
      locale: 'en_IN',
      type,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: descriptionText,
    },
  }
}

/**
 * Readable URL segment from a display name: lowercase, ampersands to "and",
 * punctuation collapsed. Used for future categorical hub/scheme slugs
 * (state, ministry, department, category names from the source data).
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}
