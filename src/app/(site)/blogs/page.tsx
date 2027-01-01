import type { Metadata } from 'next'
import { INDEX_THIN_COLLECTIONS, pageMetadata } from '@/lib/seo/site'
import { CollectionPage } from '@/components/marketing/collection-page'
import { BLOGS } from '@/lib/marketing/resources'

export const metadata: Metadata = pageMetadata({ title: 'Blogs & guides', description: 'Plain-language business guides for founders and operators.', path: '/blogs', noindex: !INDEX_THIN_COLLECTIONS })
export default function BlogsPage() { return <CollectionPage eyebrow="Blogs & guides" title={<>The useful read for <span>the work in front of you.</span></>} description="Understand the decision behind the form, the authority behind the programme, and the practical next step." resources={BLOGS} accent="vv-collection-blue" /> }
