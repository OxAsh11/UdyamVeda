import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'
import { JsonLd } from '@/components/seo/json-ld'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo/site'
import { organizationGraph } from '@/lib/seo/structured-data'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Udyam Veda — clearer paths for Indian businesses', template: '%s · Udyam Veda' },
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
    title: 'Udyam Veda — clearer paths for Indian businesses',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Udyam Veda — clearer paths for Indian businesses',
    description: SITE_DESCRIPTION,
  },
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Udyam Veda' },
  icons: { icon: '/icons/icon.svg', apple: '/icons/icon.svg' },
  other: { 'mobile-web-app-capable': 'yes' },
}

export const viewport: Viewport = { themeColor: '#102a43', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className="min-h-full">
        <JsonLd data={organizationGraph()} />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WJ93JJFV"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {children}
        <Toaster />
        <Script id="gtm-init" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());`}</Script>
        <Script src="https://www.googletagmanager.com/gtm.js?id=GTM-WJ93JJFV" strategy="afterInteractive" />
        <Script id="service-worker" strategy="afterInteractive">{`if ('serviceWorker' in navigator) { window.addEventListener('load', async function() { const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1'; if (isLocal) { const registrations = await navigator.serviceWorker.getRegistrations(); await Promise.all(registrations.map(function(registration) { return registration.unregister(); })); const cacheKeys = await caches.keys(); await Promise.all(cacheKeys.map(function(key) { return caches.delete(key); })); return; } navigator.serviceWorker.register('/sw.js').catch(function() {}); }); }`}</Script>
      </body>
    </html>
  )
}
