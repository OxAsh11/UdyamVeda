import Link from 'next/link'
import { BookOpen, Compass, Search } from 'lucide-react'
import { WaitlistLink } from '@/components/marketing/waitlist-cta'
import { WaitlistDialog } from '@/components/marketing/waitlist-dialog'
import { ALL_GUIDES } from '@/lib/enriched/guides'
import { scopeCounts } from '@/lib/marketing/patra'
import { WAITLIST_POPUP_ENABLED } from '@/lib/marketing/waitlist'

const navItems = [
  { href: '/schemes', label: 'Schemes' },
  { href: '/categories', label: 'By category' },
  { href: '/blogs', label: 'Guides & blogs' },
  { href: '/news', label: 'News' },
  { href: '/government', label: 'Government portals' },
  { href: '/insights', label: 'Insights' },
  { href: '/methodology', label: 'How we check' },
  { href: '/about', label: 'About' },
]

const GUIDE_COUNT = ALL_GUIDES.length
const STATE_COUNT = [...scopeCounts(ALL_GUIDES).keys()].filter(label => label !== 'India').length

export function BrandMark() {
  return (
    <Link href="/" className="pt-logo" aria-label="Udyam Veda home">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logo; next/image adds nothing for a vector */}
      <img src="/brand/udyamveda-logo-horizontal.svg" alt="UdyamVeda उद्यमवेद" width={201} height={44} />
    </Link>
  )
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="vv-site min-h-screen">
      <header className="pt-wrap">
        <div className="pt-strip">
          <span>{GUIDE_COUNT} scheme guides · {STATE_COUNT} states and UTs · every guide linked to its official source</span>
          <WaitlistLink variant="text" />
        </div>
        <div className="pt-masthead">
          <BrandMark />
          <form className="pt-search" action="/schemes" method="get" role="search">
            <label htmlFor="site-search" className="sr-only">Search schemes</label>
            <input id="site-search" type="search" name="q" placeholder="Search schemes, ministries, states" />
            <button type="submit" aria-label="Search"><Search size={18} /></button>
          </form>
        </div>
        <nav className="pt-nav" aria-label="Primary navigation">
          {navItems.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>
      </header>
      <main>{children}</main>
      {WAITLIST_POPUP_ENABLED && <WaitlistDialog />}
      <footer className="pt-footer">
        <div className="pt-wrap">
          <div className="pt-footer-grid">
            <div>
              <BrandMark />
              <p className="pt-small" style={{ margin: '6px 0 0', maxWidth: 300 }}>Government schemes for Indian businesses, in plain words. The official authority always has the final word.</p>
              <WaitlistLink variant="text" />
            </div>
            <div>
              <p className="pt-footer-label">Explore</p>
              <Link href="/schemes">All schemes</Link>
              <Link href="/categories">Scheme categories</Link>
              <Link href="/resources">Resource library</Link>
              <Link href="/government">Government portals</Link>
              <Link href="/insights">Market intelligence</Link>
            </div>
            <div>
              <p className="pt-footer-label">Learn</p>
              <Link href="/blogs">Guides &amp; blogs</Link>
              <Link href="/news">News &amp; updates</Link>
              <Link href="/methodology">How we check</Link>
              <Link href="/about">About us</Link>
            </div>
            <div>
              <p className="pt-footer-label">Legal</p>
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/terms">Terms of Use</Link>
              <Link href="/disclaimer">Disclaimer</Link>
              <Link href="/cookies">Cookie Policy</Link>
              <Link href="/grievance">Grievance Redressal</Link>
              <Link href="/accessibility">Accessibility</Link>
            </div>
          </div>
          <div className="pt-footer-bottom"><span>© 2026 Udyam Veda</span><span>Every source is dated and linked.</span></div>
        </div>
      </footer>
    </div>
  )
}

export function SectionEyebrow({ children, icon: Icon = Compass }: { children: React.ReactNode; icon?: typeof Compass }) {
  return <p className="vv-eyebrow"><Icon size={15} /> {children}</p>
}

export function ResourceTypeIcon() {
  return <span className="vv-type-icon" aria-hidden="true"><BookOpen size={16} /></span>
}
