import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { IBM_Plex_Sans, Noto_Serif_Devanagari, Source_Serif_4 } from 'next/font/google'
import './globals.css'
import './patra.css'
import { Toaster } from '@/components/ui/sonner'
import { JsonLd } from '@/components/seo/json-ld'
import { CookieConsentBanner, GoogleTagManagerGate } from '@/components/consent/cookie-consent'
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/seo/site'
import { organizationGraph } from '@/lib/seo/structured-data'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: '%s · Udyam Veda' },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'business',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Udyam Veda' },
  icons: { icon: '/icons/icon.svg', apple: '/icons/icon.svg' },
  other: { 'mobile-web-app-capable': 'yes' },
}

// Patra public-website fonts, self-hosted by next/font. Used only under .vv-site
// (see patra.css), so the signed-in app keeps its own type.
const ptSerif = Source_Serif_4({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--pt-serif' })
const ptSans = IBM_Plex_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--pt-sans' })
const ptDeva = Noto_Serif_Devanagari({ subsets: ['devanagari'], weight: ['500', '700'], display: 'swap', variable: '--pt-deva' })

export const viewport: Viewport = { themeColor: '#102a43', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`h-full antialiased ${ptSerif.variable} ${ptSans.variable} ${ptDeva.variable}`}>
      <body className="min-h-full">
        <JsonLd data={organizationGraph()} />
        {children}
        <Toaster />
        <GoogleTagManagerGate />
        <CookieConsentBanner />
        <Script id="service-worker" strategy="afterInteractive">{`if ('serviceWorker' in navigator) { window.addEventListener('load', async function() { const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1'; if (isLocal) { const registrations = await navigator.serviceWorker.getRegistrations(); await Promise.all(registrations.map(function(registration) { return registration.unregister(); })); const cacheKeys = await caches.keys(); await Promise.all(cacheKeys.map(function(key) { return caches.delete(key); })); return; } navigator.serviceWorker.register('/sw.js').catch(function() {}); }); }`}</Script>
      </body>
    </html>
  )
}
