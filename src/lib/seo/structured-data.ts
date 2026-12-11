import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from './site'

export const organizationId = `${SITE_URL}/#organization`
export const websiteId = `${SITE_URL}/#website`

export function organizationGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: absoluteUrl('/icons/icon.svg'),
        description: SITE_DESCRIPTION,
        areaServed: { '@type': 'Country', name: 'India' },
        // How content is researched, reviewed and kept current (E-E-A-T trust signals).
        publishingPrinciples: absoluteUrl('/methodology'),
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          url: absoluteUrl('/grievance'),
          availableLanguage: ['en-IN'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: 'en-IN',
        publisher: { '@id': organizationId },
      },
    ],
  }
}

export type BreadcrumbItem = { name: string; path: string }

export function breadcrumbGraph(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function webPageGraph(input: {
  path: string
  name: string
  description: string
  dateModified?: string
  isPartOfWebsite?: boolean
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': absoluteUrl(input.path),
    url: absoluteUrl(input.path),
    name: input.name,
    description: input.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': websiteId },
    publisher: { '@id': organizationId },
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  }
}

export function articleGraph(input: {
  path: string
  headline: string
  description: string
  /** ISO date. Omit when the source only carries a display string we cannot parse. */
  datePublished?: string
  dateModified?: string
  authorName?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': absoluteUrl(input.path),
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(input.path) },
    headline: input.headline,
    description: input.description,
    inLanguage: 'en-IN',
    author: input.authorName
      ? { '@type': 'Organization', name: input.authorName }
      : { '@id': organizationId },
    publisher: { '@id': organizationId },
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  }
}

export function faqGraph(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  }
}

export function itemListGraph(input: { path: string; name: string; items: Array<{ name: string; path: string }> }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    url: absoluteUrl(input.path),
    name: input.name,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  }
}
