/**
 * Guide quality scan (E-E-A-T item 7). Read-only: reports, never edits.
 *
 *   npx tsx scripts/scan-guide-quality.ts            text rules only
 *   npx tsx scripts/scan-guide-quality.ts --links    also fetch every reference URL
 *
 * Writes docs/seo/guide-quality-scan.md and docs/seo/guide-quality-scan.json.
 * Rules flag *candidates*; each finding needs a human (or source) check
 * before a guide is edited.
 */
import { writeFileSync } from 'node:fs'
import { ALL_GUIDES, guideDescription, guidePath, type EnrichedGuide } from '../src/lib/enriched/guides'

type Severity = 'error' | 'warn'
type Finding = { path: string; guide: string; rule: string; severity: Severity; detail: string }

// Renamed or replaced bodies/registrations. `current` is what the text should say.
const OUTDATED: Array<{ rule: string; pattern: RegExp; current: string; severity: Severity }> = [
  { rule: 'inverted-rename-dipp', pattern: /\bnow\s+(?:the\s+)?DIPP\b/i, current: 'DIPP became DPIIT in 2019, not the other way round', severity: 'error' },
  { rule: 'outdated-dipp', pattern: /(?<!formerly )\bDIPP\b(?![^.]{0,40}\b(?:renamed|now DPIIT|formerly|earlier))/, current: 'DPIIT (renamed from DIPP in 2019)', severity: 'warn' },
  // Many state guidelines still list these; quoting the source is fine, but a
  // reader needs to know Udyam is what they will actually hold today.
  { rule: 'outdated-udyog-aadhaar', pattern: /^(?![\s\S]*\bUdyam\b)[\s\S]*\bUdyog\s+Aadhaa?r\b/i, current: 'add: Udyam Registration replaced Udyog Aadhaar on 1 Jul 2020', severity: 'warn' },
  // Excludes the Industrial Entrepreneur Memorandum (IEM), which is still current for large units.
  { rule: 'outdated-em-ii', pattern: /^(?![\s\S]*\bUdyam\b)[\s\S]*(?:(?<!Industrial )\bEntrepreneurs?'?\s+Memorandum\b|\bEM-?II\b)/i, current: 'add: Udyam Registration replaced EM-II in 2015/2020', severity: 'warn' },
  { rule: 'outdated-mhrd', pattern: /\bMinistry of Human Resource Development\b|\bMHRD\b/, current: 'Ministry of Education (renamed 2020)', severity: 'error' },
  { rule: 'outdated-deity', pattern: /\bDeitY\b/, current: 'MeitY (2016)', severity: 'error' },
  { rule: 'outdated-planning-commission', pattern: /\bPlanning Commission\b/, current: 'NITI Aayog (2015)', severity: 'warn' },
  { rule: 'outdated-ministry-of-shipping', pattern: /\bMinistry of Shipping\b/, current: 'Ministry of Ports, Shipping and Waterways (2020)', severity: 'warn' },
  { rule: 'outdated-dac', pattern: /\bDepartment of Agriculture(?:,)? (?:and|&) Cooperation\b/i, current: 'Department of Agriculture & Farmers Welfare (2015)', severity: 'warn' },
  { rule: 'dead-host-kvic-pmegp', pattern: /kviconline\.gov\.in\/pmegp/i, current: 'pmegp.msme.gov.in', severity: 'error' },
]

const ARTIFACTS: Array<{ rule: string; pattern: RegExp }> = [
  { rule: 'ai-artifact', pattern: /\bas an AI\b|\bI (?:cannot|can't|am unable to)\b|\blanguage model\b|\bknowledge cutoff\b/i },
  { rule: 'placeholder', pattern: /\blorem ipsum\b|\bTODO\b|\bTBD\b|\bFIXME\b|\[(?:insert|placeholder|name|amount|date)[^\]]*\]|\bXX+\b|\{\{|\}\}/i },
  { rule: 'stringified-empty', pattern: /(?:^|\s)(?:undefined|null|NaN|\[object Object\])(?:\s|$|[.,;])/ },
  { rule: 'example-domain', pattern: /\bexample\.(?:com|org)\b/i },
]

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach(item => strings(item, out))
  else if (value && typeof value === 'object') Object.values(value).forEach(item => strings(item, out))
  return out
}

function snippet(text: string, match: RegExpMatchArray): string {
  const i = match.index ?? 0
  return (i > 50 ? '…' : '') + text.slice(Math.max(0, i - 50), i + match[0].length + 50).replace(/\s+/g, ' ').trim() + '…'
}

function textFindings(guide: EnrichedGuide): Finding[] {
  const path = guidePath(guide)
  const found: Finding[] = []
  const push = (rule: string, severity: Severity, detail: string) => found.push({ path, guide: guide.shortName, rule, severity, detail })
  const texts = strings({ ...guide, references: guide.references.map(r => r.title) })

  for (const text of texts) {
    for (const { rule, pattern, current, severity } of OUTDATED) {
      const m = text.match(pattern); if (m) push(rule, severity, `${snippet(text, m)} → should be: ${current}`)
    }
    for (const { rule, pattern } of ARTIFACTS) {
      const m = text.match(pattern); if (m) push(rule, 'error', snippet(text, m))
    }
    // Calendar: a close date or validity end in a past year, on a page presented as live.
    for (const m of text.matchAll(/\b(?:last date|deadline|closes?|apply (?:by|before)|till|until|valid up ?to|in force (?:till|until))\b[^.]{0,40}\b(20(?:1\d|2[0-5]))\b/gi)) {
      push('stale-deadline-year', 'error', snippet(text, m))
    }
  }

  for (const ref of guide.references) {
    if (/^http:\/\//i.test(ref.url)) push('insecure-reference', 'warn', ref.url)
    try { new URL(ref.url) } catch { push('invalid-reference-url', 'error', ref.url) }
  }
  if (!guide.faqs.length) push('missing-faqs', 'warn', 'guide has no FAQs')

  // Copy-paste inside one guide: the same long sentence twice.
  const seen = new Map<string, number>()
  // Model what the page renders (enriched-guide-article.tsx), not every data
  // field: whoShouldConsider/cautions are fallbacks, and the self-check drops
  // lines the fit checks already show.
  const norm = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase()
  const fit = guide.fitChecks ?? guide.whoShouldConsider
  const selfCheck = guide.eligibility.slice(0, 4).filter(item => !new Set(fit.map(norm)).has(norm(item)))
  const rendered = strings([fit, guide.notFitChecks ?? guide.cautions, selfCheck, guide.whatItIs, guide.benefitTable?.length ? guide.benefitTable.map(r => r.benefit) : guide.benefits, guide.eligibility, guide.cautions, guide.faqs.map(f => f.answer), (guide.keyFacts ?? []).map(k => k.value)])
  for (const sentence of rendered.flatMap(t => t.split(/(?<=[.!?])\s+/)).map(s => s.trim()).filter(s => s.length > 60)) {
    seen.set(sentence, (seen.get(sentence) ?? 0) + 1)
  }
  for (const [sentence, count] of seen) if (count > 2) push('repeated-sentence', 'warn', `×${count}: ${sentence.slice(0, 110)}…`)
  return found
}

// Cross-guide boilerplate: identical descriptions (what search results and
// scheme cards show) signal templated, low-value pages.
function duplicateSummaries(): Finding[] {
  const bySummary = new Map<string, EnrichedGuide[]>()
  for (const g of ALL_GUIDES) bySummary.set(guideDescription(g).trim(), [...(bySummary.get(guideDescription(g).trim()) ?? []), g])
  return [...bySummary].filter(([, gs]) => gs.length > 1).flatMap(([summary, gs]) =>
    gs.map(g => ({ path: guidePath(g), guide: g.shortName, rule: 'duplicate-description', severity: 'warn' as Severity, detail: `same summary as ${gs.length - 1} other guide(s): "${summary.slice(0, 90)}…"` })))
}

type LinkResult = { url: string; status: number | null; outcome: 'ok' | 'broken' | 'unreachable'; note?: string }

async function checkLink(url: string): Promise<LinkResult> {
  const attempt = async () => {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; UdyamVedaLinkCheck/1.0)', accept: 'text/html,application/pdf,*/*' } })
    await res.body?.cancel().catch(() => {})
    return res.status
  }
  try {
    const status = await attempt()
    if (status === 404 || status === 410) return { url, status, outcome: 'broken' }
    if (status >= 200 && status < 400) return { url, status, outcome: 'ok' }
    return { url, status, outcome: 'unreachable', note: 'non-2xx (often bot blocking on gov sites)' }
  } catch (error) {
    const cause = (error as { cause?: { code?: string } }).cause?.code ?? (error as Error).name
    return { url, status: null, outcome: cause === 'ENOTFOUND' ? 'broken' : 'unreachable', note: cause === 'ENOTFOUND' ? 'domain does not resolve' : cause }
  }
}

async function checkLinks(urls: string[], concurrency = 12): Promise<LinkResult[]> {
  const results: LinkResult[] = []
  let next = 0
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (next < urls.length) { const url = urls[next++]; results.push(await checkLink(url)) }
  }))
  return results
}

const findings = [...ALL_GUIDES.flatMap(textFindings), ...duplicateSummaries()]
const withLinks = process.argv.includes('--links')
const links = withLinks ? await checkLinks([...new Set(ALL_GUIDES.flatMap(g => g.references.map(r => r.url)))]) : []
const brokenUrls = new Set(links.filter(l => l.outcome === 'broken').map(l => l.url))
for (const g of ALL_GUIDES) for (const r of g.references) if (brokenUrls.has(r.url)) {
  const l = links.find(x => x.url === r.url)!
  findings.push({ path: guidePath(g), guide: g.shortName, rule: 'broken-reference', severity: 'error', detail: `${r.url} (${l.status ?? l.note})` })
}

// Verification-due notices (rendered on the guide page, never noindexed):
// a guide qualifies when the source text gives an end/close date in a past
// year, or when its primary "Official source" link is dead (404/410/no DNS).
// Timeouts and bot-blocks are inconclusive and never qualify. Only written
// on a --links run, so a text-only run cannot silently drop link evidence.
const STALE_DATE = /\b(?:last date|deadline|closes?|apply (?:by|before)|till|until|valid up ?to|in force (?:till|until))\b[^.]{0,40}\b(20(?:1\d|2[0-5]))\b/i
function endDateQuotes(guide: EnrichedGuide): string[] {
  const sentences = strings({ ...guide, references: [], faqs: guide.faqs.map(f => f.answer) })
    .flatMap(t => t.split(/(?<=[.!?])\s+/))
    .map(t => t.replace(/^Source listing:\s*/i, '').replace(/\s*[—-]\s*confirm the current window.*$/i, '').replace(/\s+/g, ' ').trim())
    .filter(t => STALE_DATE.test(t))
    .map(t => {
      if (t.length <= 220) return t
      // Keep the date in view: cut from shortly before the matched clause.
      const at = t.search(STALE_DATE)
      const start = Math.max(0, at - 60)
      const clipped = t.slice(start, start + 217).trim()
      return `${start > 0 ? '…' : ''}${clipped}${start + 217 < t.length ? '…' : ''}`
    })
  return [...new Set(sentences)].slice(0, 2)
}
if (withLinks) {
  const checkedOn = new Date().toISOString().slice(0, 10)
  const due: Record<string, { checkedOn: string; endDateQuotes?: string[]; deadOfficialLink?: string; deadLinks: number; totalLinks: number }> = {}
  for (const g of ALL_GUIDES) {
    const quotes = endDateQuotes(g)
    const primary = g.references[0]?.url
    const deadOfficialLink = primary && brokenUrls.has(primary) ? primary : undefined
    if (!quotes.length && !deadOfficialLink) continue
    due[guidePath(g)] = {
      checkedOn,
      ...(quotes.length ? { endDateQuotes: quotes } : {}),
      ...(deadOfficialLink ? { deadOfficialLink } : {}),
      deadLinks: g.references.filter(r => brokenUrls.has(r.url)).length,
      totalLinks: g.references.length,
    }
  }
  writeFileSync('src/lib/enriched/verification-due.json', JSON.stringify(due, null, 2) + '\n')
  console.log(`verification-due: ${Object.keys(due).length} guides (end date passed: ${Object.values(due).filter(d => d.endDateQuotes).length}, dead official link: ${Object.values(due).filter(d => d.deadOfficialLink).length})`)
}

const byRule = new Map<string, Finding[]>()
for (const f of findings) byRule.set(f.rule, [...(byRule.get(f.rule) ?? []), f])
const affected = new Set(findings.filter(f => f.severity === 'error').map(f => f.path))

const lines = [
  '# Guide quality scan', '',
  `Generated by \`scripts/scan-guide-quality.ts\`${withLinks ? ' --links' : ''}. Guides scanned: **${ALL_GUIDES.length}**. Findings: **${findings.length}** (${findings.filter(f => f.severity === 'error').length} errors, ${findings.filter(f => f.severity === 'warn').length} warnings). Guides with at least one error: **${affected.size}**.`, '',
  'Rules flag candidates. Check each against the official source before editing a guide.', '',
  ...(withLinks ? [`Reference links checked: ${links.length} unique — ${links.filter(l => l.outcome === 'ok').length} ok, ${brokenUrls.size} broken (404/410/dead domain), ${links.filter(l => l.outcome === 'unreachable').length} unreachable (timeouts/blocked; inconclusive).`, ''] : []),
  '| Rule | Severity | Count |', '| --- | --- | ---: |',
  ...[...byRule].sort((a, b) => b[1].length - a[1].length).map(([rule, fs]) => `| ${rule} | ${fs[0].severity} | ${fs.length} |`), '',
  ...[...byRule].flatMap(([rule, fs]) => [`## ${rule} (${fs.length})`, '', ...fs.slice(0, 40).map(f => `- [${f.guide}](https://udyamveda.in${f.path}) — ${f.detail.replace(/\|/g, '\\|')}`), ...(fs.length > 40 ? [`- …and ${fs.length - 40} more (see JSON)`] : []), '']),
]
writeFileSync('docs/seo/guide-quality-scan.md', lines.join('\n'))
writeFileSync('docs/seo/guide-quality-scan.json', JSON.stringify({ generatedAt: new Date().toISOString(), guides: ALL_GUIDES.length, findings, links }, null, 2))
console.log(lines.slice(2, 4 + (withLinks ? 2 : 0) + 3 + byRule.size).join('\n'))
