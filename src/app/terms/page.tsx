import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo/site'
import { Scale } from 'lucide-react'
import { SiteShell, SectionEyebrow } from '@/components/marketing/site-shell'

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Use',
  description: 'The terms that govern your use of the Udyam Veda website and product.',
  path: '/terms',
})

export default function TermsPage() {
  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-teal">
        <div className="vv-container vv-simple-hero">
          <SectionEyebrow icon={Scale}>Terms of Use</SectionEyebrow>
          <h1>Terms, <span>in plain words.</span></h1>
          <p>Last updated: 11 December 2026. By using Udyam Veda you agree to these terms.</p>
        </div>
      </section>
      <section className="vv-section">
        <div className="vv-container">
          <div className="vv-about-copy">
            <h2>What Udyam Veda is</h2>
            <p>Udyam Veda is an information service that explains government schemes, licences and business programmes, and helps you assess which ones you may be eligible for. It is not a government portal, a bank, or a financial advisor. Eligibility is always decided by the concerned authority or lender.</p>

            <h2>Your account</h2>
            <p>You are responsible for the accuracy of the information you provide and for keeping your credentials secure. Notify us promptly at <a href="mailto:support@udyamveda.in">support@udyamveda.in</a> if you suspect unauthorised access.</p>

            <h2>Acceptable use</h2>
            <p>Do not misuse the service: no unlawful use, no attempts to access other users’ accounts, no scraping or automated harvesting of the catalog beyond normal browsing, and no interference with the service’s operation. We may suspend accounts that breach these terms.</p>

            <h2>Scheme information</h2>
            <p>Scheme details are compiled from official sources and dated on each page, but programmes change frequently. Benefit amounts, rates and windows shown are indicative. Always confirm current terms on the official portal linked from each record before applying. See our <a href="/disclaimer">Disclaimer</a>.</p>

            <h2>Intellectual property</h2>
            <p>Udyam Veda’s original content, design and software are ours. Official scheme documents remain the property of their issuing authorities and are linked, not republished as our own.</p>

            <h2>Liability</h2>
            <p>The service is provided “as is” without warranties of any kind. To the extent permitted by law, we are not liable for losses arising from decisions taken in reliance on scheme information, or from actions of scheme authorities and lenders.</p>

            <h2>Changes and termination</h2>
            <p>We may update these terms and will date the revision on this page. You may stop using the service at any time; account data handling on closure is described in the <a href="/privacy">Privacy Policy</a>.</p>

            <h2>Governing law</h2>
            <p>These terms are governed by the laws of India. Questions: <a href="mailto:support@udyamveda.in">support@udyamveda.in</a> (see also <a href="/grievance">Grievance Redressal</a>).</p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
