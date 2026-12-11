import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo/site'
import { ShieldCheck } from 'lucide-react'
import { SiteShell, SectionEyebrow } from '@/components/marketing/site-shell'

export const metadata: Metadata = pageMetadata({
  title: 'Disclaimer',
  description: 'How Udyam Veda handles scheme information, accuracy, and the limits of what we can promise.',
  path: '/disclaimer',
})

export default function DisclaimerPage() {
  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-teal">
        <div className="vv-container vv-simple-hero">
          <SectionEyebrow icon={ShieldCheck}>Disclaimer</SectionEyebrow>
          <h1>Read this <span>before you apply.</span></h1>
          <p>Last updated: 11 December 2026.</p>
        </div>
      </section>
      <section className="vv-section">
        <div className="vv-container">
          <div className="vv-about-copy">
            <h2>Information, not assurance</h2>
            <p>Udyam Veda explains government schemes and licences from official sources. Nothing on this website guarantees that you are eligible for a scheme, that an application will be sanctioned, or that a benefit will be paid. Eligibility is decided solely by the concerned implementing authority or lender under its current guidelines.</p>

            <h2>Accuracy and freshness</h2>
            <p>We source every record from official publications, date it (“last checked”), and link the primary source. Scheme terms — amounts, rates, quotas, windows and documents — change frequently and sometimes without notice. A record can lag an official amendment. Always verify the current terms on the official portal before you apply, pay any fee, or commit funds.</p>

            <h2>Not financial or legal advice</h2>
            <p>Content here is general information about public programmes. It is not personal financial, tax, legal or business advice. For decisions with material money at stake, consult the issuing authority, your bank, or a qualified professional.</p>

            <h2>External links</h2>
            <p>Pages link to government portals and official documents. We are not responsible for the content, availability or practices of third-party portals, and a link is not an endorsement.</p>

            <h2>Unverified listings</h2>
            <p>Pages badged “Unverified listing” in the discovered section are mirrored from a public dataset for discovery only. They carry no eligibility assessment and must be verified against the official source before any action.</p>

            <h2>Availability</h2>
            <p>We aim to keep information current and the service available, but we do not warrant uninterrupted access or error-free content. Corrections are welcome at <a href="mailto:support@udyamveda.in">support@udyamveda.in</a>.</p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
