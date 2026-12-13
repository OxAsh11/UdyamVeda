import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import { SiteShell } from '@/components/marketing/site-shell'
import { CategoryArt } from '@/components/marketing/patra/category-art'
import { getResource, RESOURCES } from '@/lib/marketing/resources'
import { categoryArt } from '@/lib/marketing/patra'
import { JsonLd } from '@/components/seo/json-ld'
import { INDEX_THIN_COLLECTIONS, pageMetadata } from '@/lib/seo/site'
import { articleGraph, breadcrumbGraph } from '@/lib/seo/structured-data'

export function generateStaticParams() { return RESOURCES.map(resource => ({ slug: resource.slug })) }

function resourceDateIso(updated: string): string | undefined {
  const match = updated.match(/(\d{2} \w{3} \d{4})/)
  if (!match) return undefined
  const date = new Date(`${match[1]}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug
  const resource = getResource(slug)
  return resource
    ? pageMetadata({ title: resource.title, description: resource.summary, path: `/resources/${slug}`, type: 'article', modifiedTime: resourceDateIso(resource.updated), noindex: !INDEX_THIN_COLLECTIONS })
    : pageMetadata({ title: 'Resource not found', path: `/resources/${slug}`, noindex: true })
}

export default async function ResourcePage({ params }: { params: Promise<{ slug: string }> }) {
  const resource = getResource((await params).slug)
  if (!resource) notFound()
  const related = RESOURCES.filter(item => item.slug !== resource.slug && (item.category === resource.category || item.tags.some(tag => resource.tags.includes(tag)))).slice(0, 3)
  const isInternal = resource.sourceUrl.startsWith('/')
  const dateIso = resourceDateIso(resource.updated)
  const art = categoryArt(resource.categoryKey)
  const cssVars = { '--pt-cat': art.color } as React.CSSProperties

  return (
    <SiteShell>
      <JsonLd data={breadcrumbGraph([{ name: 'Home', path: '/' }, { name: 'Resource library', path: '/resources' }, { name: resource.title, path: `/resources/${resource.slug}` }])} />
      <JsonLd data={articleGraph({ path: `/resources/${resource.slug}`, headline: resource.title, description: resource.summary, datePublished: dateIso, dateModified: dateIso })} />
      <div className="pt-wrap">
        <nav aria-label="Breadcrumb" className="pt-crumbs">
          <Link href="/">Home</Link><span aria-hidden="true">›</span><Link href="/resources">Resource library</Link>
        </nav>
        <article className="pt-article" style={cssVars}>
          <p className="pt-kicker" style={{ color: art.color }}>{resource.type} · {resource.tags[0] ?? resource.location}</p>
          <h1 className="pt-h1">{resource.title}</h1>
          <p className="pt-lede">{resource.summary}</p>
          <div className="pt-byline"><span>For {resource.audience.charAt(0).toLowerCase()}{resource.audience.slice(1)}</span><span>{resource.updated}</span><span>Source: {resource.source}</span></div>
          <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="pt-cover" style={{ background: art.tint }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- editor photos come from varied hosts */}
              {resource.image ? <img src={resource.image.src} alt={resource.image.alt} /> : <CategoryArt categoryKey={resource.categoryKey} size={140} />}
            </div>
            {resource.image && <figcaption className="pt-small">Photo: {resource.image.credit}</figcaption>}
          </figure>
          <div className="pt-prose">
            <p className="pt-dropcap">{resource.detail}</p>
            <h2 className="pt-h2">What to keep in mind</h2>
            <ol>{resource.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ol>
          </div>
          <div className="pt-source-box">
            <div><strong>Where the official process begins</strong><div className="pt-muted">{resource.source}. Udyam Veda explains; the official source decides.</div></div>
            <a className="pt-btn" href={resource.sourceUrl} target={isInternal ? undefined : '_blank'} rel={isInternal ? undefined : 'noopener noreferrer'}>Open the source <ArrowUpRight size={16} /></a>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {resource.tags.map(tag => <span key={tag} className="pt-tag" style={{ color: art.color, background: art.tint }}><span style={{ color: 'var(--pt-ink)' }}>{tag}</span></span>)}
          </div>
        </article>
        {related.length > 0 && (
          <section className="pt-more" aria-labelledby="more">
            <div className="pt-section-head"><h2 className="pt-h2" id="more">Keep reading</h2><Link href="/resources">Resource library</Link></div>
            <div className="pt-more-grid">
              {related.map(item => {
                const itemArt = categoryArt(item.categoryKey)
                return (
                  <Link key={item.slug} href={`/resources/${item.slug}`} style={{ borderTopColor: itemArt.color }}>
                    <CategoryArt categoryKey={item.categoryKey} size={48} />
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span className="pt-mini-kicker" style={{ color: itemArt.color }}>{item.type}</span><strong>{item.title}</strong></span>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  )
}
