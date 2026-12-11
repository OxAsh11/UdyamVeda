import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo/site'
import { Accessibility } from 'lucide-react'
import { SiteShell, SectionEyebrow } from '@/components/marketing/site-shell'

export const metadata: Metadata = pageMetadata({
  title: 'Accessibility Statement',
  description: 'How Udyam Veda approaches accessibility, known limitations, and how to report barriers.',
  path: '/accessibility',
})

export default function AccessibilityPage() {
  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-teal">
        <div className="vv-container vv-simple-hero">
          <SectionEyebrow icon={Accessibility}>Accessibility</SectionEyebrow>
          <h1>Built to be <span>usable by everyone.</span></h1>
          <p>Last updated: 11 December 2026.</p>
        </div>
      </section>
      <section className="vv-section">
        <div className="vv-container">
          <div className="vv-about-copy">
            <h2>Our commitment</h2>
            <p>Udyam Veda aims to meet the Web Content Accessibility Guidelines (WCAG) 2.1 level AA. Practical steps in place include semantic landmarks and headings, labelled controls, visible focus states, sufficient text contrast, keyboard-operable navigation, and text alternatives for meaningful imagery.</p>

            <h2>Known limitations</h2>
            <p>Some older documents linked from scheme records (official PDFs published by third-party authorities) may not be fully accessible; the issuing authority remains responsible for those files. Dense data tables in the catalog are implemented as lists on small screens, but very long scheme detail pages can still be demanding on assistive technology.</p>

            <h2>Report a barrier</h2>
            <p>If you hit an accessibility problem, tell us at <a href="mailto:support@udyamveda.in">support@udyamveda.in</a> with the page URL and what you were trying to do. We prioritise fixes that block access to content or core actions.</p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
