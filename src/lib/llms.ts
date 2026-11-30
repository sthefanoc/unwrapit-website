import 'server-only'
import {sanityFetch} from '@/sanity/lib/fetch'
import {llmsFullQuery, sitemapQuery} from '@/sanity/queries'
import {defaultLocale} from './i18n'
import {stripMarks, t, toMarkdown, toPlainText, truncate} from './content'
import {siteUrl} from './site'

const prefix: Record<string, string> = {
  page: '',
  useCase: '/use-cases',
  giftCategory: '/gift-ideas',
  giftIdea: '/gift-idea',
  caseStudy: '/case-studies',
  newsPost: '/news',
  article: '/article',
  articleCollection: '/corporate-gifting-101',
  career: '/careers',
}

const groups: [string, string[]][] = [
  ['Core pages', ['page']],
  ['Use cases', ['useCase']],
  ['Case studies', ['caseStudy']],
  ['Corporate Gifting 101 (guides)', ['articleCollection', 'article']],
  ['Gift categories', ['giftCategory']],
  ['Gift catalogue', ['giftIdea']],
  ['News', ['newsPost']],
  ['Careers', ['career']],
]

/** https://llmstxt.org — a concise, link-rich map of the site for AI assistants. */
export async function buildLlmsTxt() {
  const [docs, full] = await Promise.all([sanityFetch<any[] | null>(sitemapQuery), sanityFetch<any | null>(llmsFullQuery)])
  const base = siteUrl()
  const s = full?.settings ?? {}
  const lines: string[] = [`# ${s.siteName ?? 'Unwrapit'}`, '', `> ${t(s.aiSummary, defaultLocale) ?? ''}`, '']
  lines.push(
    `Contact: ${[s.email, s.phone].filter(Boolean).join(' · ')}`,
    `Full text of every page: ${base}/llms-full.txt`,
    `French (Canada) pages live under ${base}/fr-ca/ when translated.`,
    '',
  )
  for (const [title, types] of groups) {
    const items = (docs ?? []).filter((d) => types.includes(d._type))
    if (!items.length) continue
    lines.push(`## ${title}`, '')
    for (const d of items.sort((a, b) => String(a.title).localeCompare(String(b.title)))) {
      const path = d._type === 'page' && d.slug === 'home' ? '/' : `${prefix[d._type]}/${d.slug}`
      const desc = typeof d.description === 'string' ? d.description : toPlainText(d.description)
      lines.push(`- [${stripMarks(d.title)}](${base}${path})${desc ? `: ${truncate(desc, 180)}` : ''}`)
    }
    lines.push('')
  }
  return lines.join('\n')
}

/** Full plain-text/Markdown dump of the important content, for retrieval by LLMs. */
export async function buildLlmsFullTxt() {
  const data = await sanityFetch<any | null>(llmsFullQuery)
  if (!data) return ''
  const L = defaultLocale
  const base = siteUrl()
  const out: string[] = [`# ${data.settings?.siteName ?? 'Unwrapit'}`, '', t(data.settings?.aiSummary, L) ?? '', '']

  const sectionText = (sec: any): string[] => {
    const parts: string[] = []
    const h = stripMarks(t(sec.heading, L))
    if (h) parts.push(`### ${h}`)
    const body = t(sec.body, L) ?? t(sec.content, L)
    if (Array.isArray(body)) parts.push(toMarkdown(body))
    for (const step of sec.steps ?? []) parts.push(`**${t(step.title, L)}**: ${toPlainText(t(step.body, L))}`)
    if (sec.plans?.length) {
      parts.push(sec.plans.map((p: any) => `- **${t(p.name, L)}**: ${t(p.price, L) ?? ''} ${t(p.priceNote, L) ?? ''}`.trim()).join('\n'))
      for (const r of sec.rows ?? []) parts.push(`- ${t(r.label, L)}: ${(r.cells ?? []).map((c: any) => toPlainText(t(c, L))).join(' | ')}`)
    }
    for (const f of sec.faqs ?? []) parts.push(`**Q: ${t(f.question, L)}**\n${toPlainText(t(f.answer, L))}`)
    return parts.filter(Boolean)
  }

  out.push('## Pages', '')
  for (const p of data.pages ?? []) {
    out.push(`## ${t(p.title, L)} (${base}${p.slug === 'home' ? '/' : `/${p.slug}`})`, '')
    for (const sec of p.sections ?? []) out.push(...sectionText(sec), '')
  }
  out.push('## Use cases', '')
  for (const u of data.useCases ?? []) {
    out.push(`### ${t(u.title, L)} (${base}/use-cases/${u.slug})`, t(u.cardText, L) ?? '', '')
    for (const sec of u.sections ?? []) out.push(...sectionText(sec), '')
  }
  out.push('## Case studies', '')
  for (const c of data.caseStudies ?? []) {
    out.push(`### ${t(c.headline, L) ?? t(c.title, L)} (${base}/case-studies/${c.slug})`)
    for (const s of c.stats ?? []) out.push(`- ${t(s.value, L)} ${t(s.label, L)}`)
    out.push(toPlainText(t(c.excerpt, L)), '')
  }
  out.push('## Gift categories', '')
  for (const g of data.giftCategories ?? []) out.push(`### ${t(g.title, L)} (${base}/gift-ideas/${g.slug})`, toPlainText(t(g.summary, L)), '')
  out.push('## Gift catalogue', '')
  for (const g of data.giftIdeas ?? []) {
    const meta = [g.collection, g.vendorName, t(g.denominations, L), t(g.currencies, L)].filter(Boolean).join(' · ')
    out.push(`- **${t(g.title, L)}** (${base}/gift-idea/${g.slug})${meta ? ` — ${meta}` : ''}: ${truncate(toPlainText(t(g.summary, L)), 220)}`)
  }
  out.push('', '## Corporate Gifting 101 articles', '')
  for (const a of data.articles ?? []) out.push(`### ${t(a.title, L)} (${base}/article/${a.slug})`, '', toMarkdown(t(a.body, L)) || t(a.excerpt, L) || '', '')
  out.push('## Frequently asked questions', '')
  for (const f of data.faqs ?? []) out.push(`**Q: ${t(f.question, L)}**`, toPlainText(t(f.answer, L)), '')
  return out.join('\n').replace(/\n{3,}/g, '\n\n')
}
