import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo/site'
import { BookOpen, FileText, Mail, ShieldCheck } from 'lucide-react'
import { SiteShell, SectionEyebrow } from '@/components/marketing/site-shell'

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'What personal data Udyam Veda collects, why, how long it is kept, and the rights you have over it.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-teal">
        <div className="vv-container vv-simple-hero">
          <SectionEyebrow icon={ShieldCheck}>Privacy Policy</SectionEyebrow>
          <h1>Your data, <span>handled plainly.</span></h1>
          <p>Last updated: 11 December 2026. This policy explains what Udyam Veda collects, why, and how to control or delete it.</p>
        </div>
      </section>
      <section className="vv-section">
        <div className="vv-container">
          <div className="vv-about-copy">
            <SectionEyebrow icon={FileText}>Who we are</SectionEyebrow>
            <p>Udyam Veda (“we”, “us”) operates the public website at udyamveda.in and the product at app.udyamveda.in. This policy covers both. Questions about this policy or your data: <a href="mailto:support@udyamveda.in">support@udyamveda.in</a>.</p>

            <h2>What we collect</h2>
            <p><strong>Account data.</strong> When you sign up, we store your email address and authentication credentials (managed by our auth provider, Supabase).</p>
            <p><strong>Onboarding answers.</strong> The business facts you provide during onboarding (for example your location, project type, size and funding needs) are stored against your account so your dashboard and scheme matches stay personalised. You can skip questions — we only store what you answer.</p>
            <p><strong>Activity data.</strong> Saved schemes, applications you track, and notifications settings.</p>
            <p><strong>Cookies and analytics.</strong> Essential cookies keep you signed in. Analytics (Google Tag Manager) runs only if you accept cookies in our consent banner. See our <a href="/cookies">Cookie Policy</a> for the full list.</p>

            <h2>Why we collect it</h2>
            <p>To create and secure your account, remember your answers, match you to schemes, and understand — in aggregate — which pages help founders most. We do not sell personal data, and we do not use it for third-party advertising.</p>

            <h2>Who processes it</h2>
            <p>We use a small set of infrastructure providers to run the service: Supabase (database and authentication), Vercel (hosting), and — only with your consent — Google Tag Manager (analytics). Each processes data only to provide their service to us.</p>

            <h2>How long we keep it</h2>
            <p>Account and onboarding data are kept while your account is active. Analytics data follows Google’s retention settings. You may ask us to delete your account and associated data at any time (see below); some records may be retained where legally required.</p>

            <h2>Your rights</h2>
            <p>Subject to the Digital Personal Data Protection Act, 2023, you may request access to, correction of, or erasure of your personal data, and withdraw consent for analytics at any time via the Cookie Policy page. Write to <a href="mailto:support@udyamveda.in">support@udyamveda.in</a> — we respond within a reasonable time and confirm once action is complete.</p>

            <h2>Security</h2>
            <p>Access to accounts is protected by authentication and encrypted transport (HTTPS). No system is perfectly secure; if we become aware of a breach affecting your data, we will act promptly and notify affected users as required by law.</p>

            <h2>Changes</h2>
            <p>If this policy changes materially, we will update this page and its date. Continued use after an update means you accept the revised policy.</p>
            <p><BookOpen size={15} aria-hidden="true" /> See also our <a href="/terms">Terms of Use</a>, <a href="/disclaimer">Disclaimer</a> and <a href="/cookies">Cookie Policy</a>. Grievance contact: <a href="mailto:support@udyamveda.in"><Mail size={14} aria-hidden="true" /> support@udyamveda.in</a>.</p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
