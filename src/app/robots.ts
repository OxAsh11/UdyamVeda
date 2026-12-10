import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/seo/site'

// Public website (udyamveda.in) only: product/auth/admin paths live on
// app.udyamveda.in and must stay out of the index. `/schemes/discovered/*`
// stays crawlable (follow) but is noindex per-page until a listing has been
// enriched and verified — see docs/seo/udyamveda-seo-strategy.md.
const DISALLOW = ['/admin/', '/dashboard/', '/api/', '/onboarding', '/start', '/login', '/signup', '/auth/']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      // AI search crawlers: welcome on public pages, same product-path exclusions.
      { userAgent: ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'], allow: '/', disallow: DISALLOW },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  }
}
