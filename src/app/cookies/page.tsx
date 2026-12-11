import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo/site'
import { Cookie } from 'lucide-react'
import { SiteShell, SectionEyebrow } from '@/components/marketing/site-shell'
import { CookieSettingsReset } from '@/components/consent/cookie-consent'

export const metadata: Metadata = pageMetadata({
  title: 'Cookie Policy',
  description: 'The cookies and similar technologies Udyam Veda uses, why, and how to control them.',
  path: '/cookies',
})

export default function CookiesPage() {
  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-teal">
        <div className="vv-container vv-simple-hero">
          <SectionEyebrow icon={Cookie}>Cookie Policy</SectionEyebrow>
          <h1>What cookies <span>we actually use.</span></h1>
          <p>Last updated: 11 December 2026. Essential cookies always run; analytics cookies run only with your consent.</p>
        </div>
      </section>
      <section className="vv-section">
        <div className="vv-container">
          <div className="vv-about-copy">
            <h2>Essential (always on)</h2>
            <p><strong>Sign-in session cookies</strong> (set by Supabase Auth on app.udyamveda.in) keep you logged in and secure your session. Without them the product cannot work, so they are not optional. These cookies are host-scoped: the public website and the app each hold only their own session.</p>

            <h2>Analytics (only with your consent)</h2>
            <p><strong>Google Tag Manager / Google Analytics</strong> helps us understand, in aggregate, which pages and schemes founders find useful. It loads only after you choose “Accept analytics” in the cookie banner. If you choose “Essential only”, no analytics identifiers are set by us.</p>

            <h2>Your choice, stored on your device</h2>
            <p>Your cookie choice is stored in your browser’s local storage under the key <code>uv-cookie-consent:v1</code>. It is not a tracking cookie and is never sent to our servers as an identity. Changing your mind is easy:</p>
            <p><CookieSettingsReset /></p>

            <h2>Service worker and cache storage</h2>
            <p>Our service worker caches static assets so pages load faster and reliably. It stores files in browser cache storage, not cookies, and holds no personal data.</p>

            <h2>Third-party cookies</h2>
            <p>When you follow a link to an official portal (for example a ministry or bank site), that site’s own cookies and policies apply. We do not control third-party cookies and do not embed third-party advertising trackers.</p>

            <h2>Questions</h2>
            <p>Write to <a href="mailto:support@udyamveda.in">support@udyamveda.in</a>. See also our <a href="/privacy">Privacy Policy</a>.</p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
