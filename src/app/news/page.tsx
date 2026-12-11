import type { Metadata } from 'next'
import { INDEX_THIN_COLLECTIONS, pageMetadata } from '@/lib/seo/site'
import { CollectionPage } from '@/components/marketing/collection-page'
import { NEWS } from '@/lib/marketing/resources'

export const metadata: Metadata = pageMetadata({ title: 'News & updates', description: 'Fresh policy and business updates with visible source context.', path: '/news', noindex: !INDEX_THIN_COLLECTIONS })
export default function NewsPage() { return <CollectionPage eyebrow="News & updates" title={<>Know what changed. <span>Know what it means.</span></>} description="A concise layer of policy, ecosystem, and business updates. Read the original source before making a consequential decision." resources={NEWS} accent="vv-collection-violet" /> }
