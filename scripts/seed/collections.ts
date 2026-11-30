/**
 * Maps the Webflow CMS CSV exports (../../cms/*.csv) to Sanity documents.
 */
import fs from 'node:fs'
import path from 'node:path'
import {parse} from 'csv-parse/sync'
import {
  CMS_DIR,
  RESOURCES_DIR,
  type Doc,
  bool,
  clean,
  docId,
  img,
  key,
  lrt,
  ls,
  lt,
  parseDate,
  ref,
  splitList,
  withKeys,
} from './lib'

type Row = Record<string, string>

function readCollection(name: string): Row[] {
  const file = fs.readdirSync(CMS_DIR).find((f) => f.startsWith(`Unwrapit - ${name} - `) && f.endsWith('.csv'))
  if (!file) throw new Error(`CSV not found for ${name}`)
  const rows = parse(fs.readFileSync(path.join(CMS_DIR, file)), {columns: true, skip_empty_lines: true, bom: true}) as Row[]
  return rows.filter((r) => r.Archived !== 'true')
}

/** Paths that are live on unwrapit.com today, from the Webflow sitemap. */
const sitemapPaths = new Set(
  [...fs.readFileSync(path.join(RESOURCES_DIR, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    new URL(m[1]).pathname.replace(/\/$/, '') || '/',
  ),
)
export const isLive = (p: string) => sitemapPaths.has(p)

/** A document is published if its page is live, or (for page-less items) it is not a Webflow draft. */
const status = (row: Row, livePath?: string) => {
  if (livePath && isLive(livePath)) return 'published'
  if (livePath) return row.Draft === 'true' ? 'draft' : 'published-nopage'
  return row.Draft === 'true' ? 'draft' : 'published'
}

export type SeedDoc = Doc & {__draft?: boolean}

const out: SeedDoc[] = []
const push = (d: SeedDoc) => {
  out.push(d)
  return d
}

const cta = (part1?: string, part2?: string, part3?: string, text?: string, type?: string) => {
  const heading = [clean(part1), part2 ? `*${clean(part2)}*` : '', clean(part3)].filter(Boolean).join(' ').replace(/\s+([.,!?])/g, '$1')
  const ctaType = /only book/i.test(type ?? '') || /^book demo$/i.test(type ?? '') ? 'demo' : /only experience/i.test(type ?? '') ? 'experience' : 'both'
  return {
    ...(heading ? {ctaHeading: ls(heading)} : {}),
    ...(text ? {ctaBody: lt(text)} : {}),
    ctaType,
  }
}

const seo = (title?: string, description?: string) =>
  title || description ? {seo: {_type: 'seo', ...(title ? {title: ls(title)} : {}), ...(description ? {description: lt(description)} : {})}} : {}

export function buildCollections() {
  /* ---------- Page tags ---------- */
  for (const r of readCollection('Page categories')) {
    push({_id: docId('pageCategory', r.Slug), _type: 'pageCategory', title: r.Name, slug: {_type: 'slug', current: r.Slug}})
  }
  const tag = (slug: string) => ref(docId('pageCategory', slug))

  /* ---------- Authors ---------- */
  for (const r of readCollection('Authors')) {
    push({
      _id: docId('author', r.Slug),
      _type: 'author',
      name: r.Name,
      slug: {_type: 'slug', current: r.Slug},
      photo: img(r['Profile Picture']),
      bio: lrt(r['Author Bio']),
    })
  }
  // Authors referenced by content but missing from the Authors CSV.
  const knownAuthors = new Set(out.filter((d) => d._type === 'author').map((d) => d._id))
  const ensureAuthor = (slug: string) => {
    const id = docId('author', slug)
    if (!knownAuthors.has(id)) {
      knownAuthors.add(id)
      const name = slug
        .split('-')
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join(' ')
        .replace('Oreilly', "O'Reilly")
      push({_id: id, _type: 'author', name, slug: {_type: 'slug', current: slug}})
    }
    return ref(id)
  }

  /* ---------- Testimonials ---------- */
  for (const r of readCollection('Testimonials')) {
    const slide = Number.parseInt(r['Slide Number (5 max.)'], 10)
    push({
      _id: docId('testimonial', r.Slug),
      _type: 'testimonial',
      name: clean(r["Person's Name"]),
      quote: lt(r.Quote),
      jobTitle: ls(r['Job Title']),
      organization: clean(r.Organization),
      headshot: img(r["Person's Headshot"], clean(r["Person's Name"])),
      ...(Number.isFinite(slide) ? {slideOrder: slide} : {}),
    })
  }

  /* ---------- Partner logos ---------- */
  const logosByPage: Record<string, {order: number; id: string}[]> = {}
  for (const r of readCollection('Partners Logos')) {
    const id = docId('partnerLogo', r.Slug)
    push({_id: id, _type: 'partnerLogo', name: r.Name, logo: img(r['Horizontal Logo'], r.Name)})
    for (const p of splitList(r['Pages to display logos'])) (logosByPage[p] ??= []).push({order: Number(r.Order) || 99, id})
  }

  /* ---------- Platform features ---------- */
  readCollection('How it works - Technical Platforms').forEach((r, i) =>
    push({
      _id: docId('platformFeature', r.Slug),
      _type: 'platformFeature',
      title: ls(r.Title),
      image: img(r['Card Image'], r.Title),
      body: lrt(r['Card text']),
      order: i,
    }),
  )

  /* ---------- Gift categories ---------- */
  const giftCategoryRows = readCollection('Gift Ideas Categories')
  for (const r of giftCategoryRows) {
    const st = status(r, `/gift-ideas/${r.Slug}`)
    const order = Number.parseInt(r['Home Page - Display order'], 10)
    push({
      _id: docId('giftCategory', r.Slug),
      _type: 'giftCategory',
      __draft: st === 'draft',
      title: ls(r.Name),
      slug: {_type: 'slug', current: r.Slug},
      heading: ls(r['Gift Ideas Title'] || r.Name),
      image: img(r['Category Image'], r.Name),
      heroImage: img(r['Category Image Header'], r.Name),
      icon: img(r['Category Icon']),
      summary: lrt(r['Short Description Rich Text'] || (r['Short Description'] ? `<p>${r['Short Description']}</p>` : '')),
      giftsHeading: ls(r['Gift Ideas Title']),
      description: lrt(r['Long Description']),
      related: splitList(r['Related Categories']).map((s) => ref(docId('giftCategory', s))),
      ...cta(r['CTA - Title part 01'], r['CTA - Title part 02 - with colors'], r['CTA - Title part 03'], r['CTA text'], r['CTA Type'] || r['Hero CTA buttons']),
      showOnHome: bool(r['Home Page - Should display?']),
      ...(Number.isFinite(order) ? {homeOrder: order} : {}),
      hasPage: st === 'published',
    })
  }

  /* ---------- Gift ideas ---------- */
  for (const r of readCollection('Gifts Catalog')) {
    const st = status(r, `/gift-idea/${r.Slug}`)
    push({
      _id: docId('giftIdea', r.Slug),
      _type: 'giftIdea',
      __draft: st === 'draft',
      title: ls(r.Name),
      slug: {_type: 'slug', current: r.Slug},
      vendorName: clean(r['Vendor Name']),
      vendorLogo: img(r['Vendor Logo'], r['Vendor Name']),
      vendorLogoPadding: bool(r['Vendor Logo Padding']),
      website: r['Website - Link'] || undefined,
      showWebsite: bool(r['Website - Display']),
      image: img(r['Hero Image'], r.Name),
      heroImage: img(r['Header image'], r.Name),
      summary: lrt(r.Description),
      description: lrt(r['Complete Description']),
      inspiration: lrt(r['Gifting Inspiration Text']),
      denominations: ls(r['Available Gift Denominations']),
      currencies: ls(r['Available Currencies']),
      collection: clean(r['Gift Collection']) || undefined,
      categories: splitList(r['Gift Ideas Category']).map((s) => ref(docId('giftCategory', s))),
      related: [...splitList(r['Related Categories - Left']), ...splitList(r['Related Categories - Right'])].map((s) => ref(docId('giftCategory', s))),
      ...cta(r['CTA Title part 01'], r['CTA Title part 02 - colored'], r['CTA Title part 03'], r['CTA Text'], r['CTA Type']),
      hasPage: st === 'published' || (bool(r['Has standalone page?']) && isLive(`/gift-idea/${r.Slug}`)),
      showLearnMore: bool(r['Show Learn More Button']),
      ...seo(undefined, r['Meta Description']),
    })
  }

  /* ---------- FAQs ---------- */
  for (const r of readCollection('FAQs')) {
    const order = Number.parseInt(r['Question Order'], 10)
    push({
      _id: docId('faq', r.Slug),
      _type: 'faq',
      question: ls(r.Question),
      answer: lrt(r.Answer),
      ...(Number.isFinite(order) ? {order} : {}),
      pageCategories: splitList(r['Pages this appears on']).map(tag),
      giftCategories: splitList(r['Gift Categories to display question']).map((s) => ref(docId('giftCategory', s))),
    })
  }

  /* ---------- Case studies ---------- */
  for (const r of readCollection('Case Studies')) {
    const st = status(r, `/case-studies/${r.Slug}`)
    const stats = [1, 2, 3]
      .map((n) => ({num: r[`Highlight 0${n} - Number`], text: r[`Highlight 0${n} - Text`]}))
      .filter((s) => s.num)
      .map((s) => ({_type: 'stat', value: ls(s.num), label: ls(s.text)}))
    const author = splitList(r.Author)[0]
    push({
      _id: docId('caseStudy', r.Slug),
      _type: 'caseStudy',
      __draft: st === 'draft',
      title: ls(r['Name (use client name)']),
      slug: {_type: 'slug', current: r.Slug},
      clientName: clean(r['Client Name']) || clean(r['Name (use client name)']),
      clientLogo: img(r['Client Logo'], r['Client Name']),
      headline: ls(r['Headline (max. 84 characters)']),
      excerpt: lrt(r['Description (max. 320 characters)']),
      image: img(r['Graphic/Preview'], r['Headline (max. 84 characters)']),
      heroEyebrow: ls(r['Hero Top subtitle']),
      heroTitle: ls(r['Hero title'] || r['Headline (max. 84 characters)']),
      heroText: lt(r['Hero short description']),
      heroLogo: img(r['Hero logo']),
      heroImage: img(r['Hero image'], r['Client Name']),
      stats: withKeys(stats),
      body: lrt(r['Long description']),
      atAGlance: lrt(r['At a glance - Content']),
      ...(r.Testimonial ? {testimonial: {_type: 'reference', _ref: docId('testimonial', r.Testimonial)}} : {}),
      pdfUrl: r['PDF to Download'] || undefined,
      linkTo: /pdf/i.test(r['Link to PDF or custom page']) ? 'pdf' : 'page',
      ...(author ? {author: {...ensureAuthor(author), _key: undefined}} : {}),
      publishedAt: parseDate(r['Published On'], r['Created On']),
      related: splitList(r['Other Case Studies']).map((s) => ref(docId('caseStudy', s))),
      ...cta(r['CTA part 01 - regular'], r['CTA part 02 - highlighted'], r['CTA part 03 - regular'], r['CTA Text'], r['CTA Type']),
    })
  }

  /* ---------- News ---------- */
  for (const r of readCollection('News')) {
    const external = r['Link to Press (if external)']
    // A URL in Webflow's sitemap is live, even when the CMS row says Draft (unpublished edits).
    const st = external && !isLive(`/news/${r.Slug}`) ? (r.Draft === 'true' ? 'draft' : 'published') : status(r, `/news/${r.Slug}`)
    const author = splitList(r.Author)[0]
    push({
      _id: docId('newsPost', r.Slug),
      _type: 'newsPost',
      __draft: st === 'draft',
      title: ls(r.Title),
      slug: {_type: 'slug', current: r.Slug},
      excerpt: lt(r.Excerpt),
      image: img(r.Thumbnail, r.Title),
      body: lrt(r.Content),
      externalUrl: external || undefined,
      mediaSource: clean(r['Media Source (if external)']) || undefined,
      ...(author ? {author: {...ensureAuthor(author), _key: undefined}} : {}),
      publishedAt: parseDate(r['Date Published (if not today)'], r['Published On'], r['Created On']),
      related: splitList(r['Related news']).map((s) => ref(docId('newsPost', s))),
      ...cta(r['CTA title - part 01 - regular'], r['CTA title - part 02 - highlighted'], r['CTA title - part 03 - regular'], r['CTA Text'], r['CTA Type']),
      ...seo(r['SEO Title Tag'], r['SEO Meta Description']),
    })
  }

  /* ---------- Corporate Gifting 101 ---------- */
  readCollection('Corporate Gifting 101 Collections').forEach((r, i) => {
    const st = status(r, `/corporate-gifting-101/${r.Slug}`)
    push({
      _id: docId('articleCollection', r.Slug),
      _type: 'articleCollection',
      __draft: st === 'draft',
      title: ls(r['Use Case Segment'] || r.Title),
      slug: {_type: 'slug', current: r.Slug},
      description: lrt(r['Use Case Description']),
      heroImage: img(r['Hero Image'], r.Title),
      conversionHeading: ls(r['Conversion Title']),
      conversionBody: lrt(r['Conversion Text 1']),
      conversionButton: r['Conversion Button'] ? {_type: 'link', label: ls(r['Conversion Button']), kind: 'experience', style: 'primary', color: 'pink'} : undefined,
      order: i,
      ...seo(r['SEO Meta Title'], r['SEO Meta Description']),
    })
  })
  // The live site still links to collections that were archived in Webflow; keep their slugs routable.
  for (const r of readCollectionIncludingArchived('Corporate Gifting 101 Collections')) {
    if (r.Archived === 'true' && isLive(`/corporate-gifting-101/${r.Slug}`)) {
      push({
        _id: docId('articleCollection', r.Slug),
        _type: 'articleCollection',
        title: ls(r['Use Case Segment'] || r.Title),
        slug: {_type: 'slug', current: r.Slug},
        description: lrt(r['Use Case Description']),
        heroImage: img(r['Hero Image'], r.Title),
        conversionHeading: ls(r['Conversion Title']),
        conversionBody: lrt(r['Conversion Text 1']),
        conversionButton: r['Conversion Button'] ? {_type: 'link', label: ls(r['Conversion Button']), kind: 'experience', style: 'primary', color: 'pink'} : undefined,
        ...seo(r['SEO Meta Title'], r['SEO Meta Description']),
      })
    }
  }

  for (const r of readCollection('Corporate Gifting 101 Articles')) {
    const st = status(r, `/article/${r.Slug}`)
    const author = splitList(r.Author)[0]
    const collection = splitList(r['Corporate Gifting Collection'])[0]
    push({
      _id: docId('article', r.Slug),
      _type: 'article',
      __draft: st === 'draft',
      title: ls(r.Title),
      subtitle: ls(r.Subtitle),
      slug: {_type: 'slug', current: r.Slug},
      excerpt: lt(r.Excerpt),
      image: img(r.Thumbnail, r.Title),
      body: lrt(r.Content),
      ...(collection ? {collection: {_type: 'reference', _ref: docId('articleCollection', collection)}} : {}),
      ...(author ? {author: {...ensureAuthor(author), _key: undefined}} : {}),
      publishedAt: parseDate(r['Date Published (if not today)'], r['Published On'], r['Created On']),
      related: splitList(r['Related articles']).map((s) => ref(docId('article', s))),
      ...cta(r['CTA Title - part 01 - regular'], r['CTA Title - part 02 - highlighted'], r['CTA title - part 03 - regular'], r['CTA Text'], r['CTA Type']),
      ...seo(r['SEO Title Tag'], r['SEO Meta Description']),
    })
  }

  /* ---------- Careers ---------- */
  for (const r of readCollection('Careers')) {
    push({
      _id: docId('career', r.Slug),
      _type: 'career',
      __draft: r.Draft === 'true',
      title: ls(r.Title),
      slug: {_type: 'slug', current: r.Slug},
      summary: lt(r.Summary),
      body: lrt(r.Description),
      applicationUrl: r['Application URL'] || undefined,
      active: bool(r.Active),
      publishedAt: parseDate(r['Published On'], r['Created On']),
    })
  }

  return {docs: out, logosByPage, rows: {useCases: readCollection('Use Cases'), splits: readCollection('Use Case Split Sections'), impact: readCollection('Impact Numbers'), ctas: readCollection('CTA Components'), relatedBoards: readCollection('Related Gift Categories Components'), giftCategories: giftCategoryRows}}
}

function readCollectionIncludingArchived(name: string): Row[] {
  const file = fs.readdirSync(CMS_DIR).find((f) => f.startsWith(`Unwrapit - ${name} - `) && f.endsWith('.csv'))!
  return parse(fs.readFileSync(path.join(CMS_DIR, file)), {columns: true, skip_empty_lines: true, bom: true}) as Row[]
}

export {key}
