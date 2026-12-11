import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo/site'
import { Mail, MessageSquareWarning } from 'lucide-react'
import { SiteShell, SectionEyebrow } from '@/components/marketing/site-shell'

export const metadata: Metadata = pageMetadata({
  title: 'Grievance Redressal',
  description: 'How to raise a complaint or correction with Udyam Veda, and how we respond.',
  path: '/grievance',
})

export default function GrievancePage() {
  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-teal">
        <div className="vv-container vv-simple-hero">
          <SectionEyebrow icon={MessageSquareWarning}>Grievance Redressal</SectionEyebrow>
          <h1>Something wrong? <span>Tell us.</span></h1>
          <p>We treat complaints about accuracy, privacy and account issues seriously — and fix what we can find.</p>
        </div>
      </section>
      <section className="vv-section">
        <div className="vv-container">
          <div className="vv-about-copy">
            <h2>Contact the Grievance Officer</h2>
            <p>Email: <a href="mailto:support@udyamveda.in"><Mail size={14} aria-hidden="true" /> support@udyamveda.in</a></p>
            <p>Please include: the page or scheme URL, what is wrong or what happened, and the outcome you are seeking. For privacy requests (access, correction, erasure), see the <a href="/privacy">Privacy Policy</a>.</p>

            <h2>How we respond</h2>
            <p>We acknowledge complaints within 24 hours and aim to resolve them within 15 days of receipt, in line with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021. If resolution needs more time, we will tell you the status and the expected timeline.</p>

            <h2>What we can and cannot fix</h2>
            <p>We can correct our content, fix account problems, and delete your personal data on request. We cannot change decisions of government authorities or lenders — for scheme eligibility or application status, the issuing authority’s channel (linked on each record) is the right route.</p>

            <h2>Escalation</h2>
            <p>If you are not satisfied with our response, you may escalate to the competent authority under applicable law. Nothing here limits any statutory right you may have.</p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
