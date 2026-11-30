/**
 * Helpers shared by the seed scripts: ids, keys, localized values, images,
 * references and an HTML → Portable Text converter.
 */
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {JSDOM} from 'jsdom'

export const ROOT = path.resolve(__dirname, '../../..')
export const EXPORT_DIR = path.join(ROOT, 'unwrapit-597e55.webflow')
export const CMS_DIR = path.join(ROOT, 'cms')
export const RESOURCES_DIR = path.join(ROOT, 'additional-resources')
export const SITE_ORIGIN = 'https://www.unwrapit.com'

export type Doc = {_id: string; _type: string; [key: string]: unknown}

let keyCounter = 0
export const key = () => (keyCounter++).toString(36).padStart(6, 'k') + createHash('md5').update(String(keyCounter)).digest('hex').slice(0, 6)

export const withKeys = <T extends object>(items: T[]): (T & {_key: string})[] => items.map((i) => ({_key: key(), ...i}))

export const docId = (type: string, slug: string) =>
  `${type}-${slug}`.toLowerCase().replace(/[^a-z0-9-_.]/g, '-').replace(/-+/g, '-').slice(0, 120)

export const clean = (s: string | undefined | null) =>
  (s ?? '')
    .replace(/[​-‍﻿]/g, '')
    .replace(/ /g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const ls = (en: string | undefined | null) => {
  const v = clean(en)
  return v ? {_type: 'localeString', en: v} : undefined
}
export const lt = (en: string | undefined | null) => {
  const v = (en ?? '').replace(/[​-‍﻿]/g, '').trim()
  return v ? {_type: 'localeText', en: v} : undefined
}
export const lrt = (html: string | undefined | null) => {
  // Some Webflow rich text has schema.org JSON pasted in as a paragraph; the site renders its own JSON-LD.
  const isPastedJsonLd = (b: any) => b._type === 'block' && /^\s*\{[\s\S]*"@context"/.test((b.children ?? []).map((c: any) => c.text).join(''))
  const blocks = htmlToBlocks(html ?? '').filter((b: any) => !isPastedJsonLd(b))
  return blocks.length ? {_type: 'localeRichText', en: blocks} : undefined
}
/** Rich text from plain paragraphs. */
export const lrtText = (...paragraphs: string[]) => lrt(paragraphs.map((p) => `<p>${p}</p>`).join(''))

/** Image that the Sanity importer will download (remote URL) or upload (local export file). */
export function img(src: string | undefined | null, alt?: string) {
  if (!src) return undefined
  let url = src.trim()
  if (!url) return undefined
  if (url.startsWith('//')) url = `https:${url}`
  if (!/^https?:/.test(url)) {
    const local = path.resolve(EXPORT_DIR, url.replace(/^\.\.\//, '').replace(/^\//, ''))
    url = `file://${local}`
  }
  if (url.includes('placeholder.') && url.includes('webflow')) return undefined
  return {
    _type: 'figure',
    _sanityAsset: `image@${encodeURI(decodeURI(url))}`,
    ...(alt ? {alt: ls(alt)} : {}),
  }
}

/** Reference registry: references to documents that only exist as drafts must be weak. */
export const publishedIds = new Set<string>()
export const allIds = new Set<string>()

export function ref(id: string) {
  return {_type: 'reference', _ref: id, _key: key()}
}

export const splitList = (v: string | undefined) =>
  (v ?? '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)

export const bool = (v: string | undefined) => v === 'true'

export function parseDate(...candidates: (string | undefined)[]) {
  for (const c of candidates) {
    if (!c) continue
    const d = new Date(c.replace(/\s*\(.*\)$/, ''))
    if (!Number.isNaN(d.getTime())) return d.toISOString()
  }
  return undefined
}

/** Make links to the live site relative so they work on every environment and locale. */
export function normalizeHref(href: string) {
  let h = href.trim()
  h = h.replace(/^https?:\/\/(www\.)?unwrapit\.com/i, '') || '/'
  h = h.replace(/\.html($|[#?])/, '$1')
  if (h === 'index') h = '/'
  if (/^[a-z0-9-]+(\/[a-z0-9-]+)*$/i.test(h)) h = `/${h}`
  return h
}

/* ------------------------------------------------------------------ */
/* HTML → Portable Text                                                */
/* ------------------------------------------------------------------ */

type Span = {_type: 'span'; _key: string; text: string; marks: string[]}
type MarkDef = {_type: string; _key: string; [k: string]: unknown}
type Block = {
  _type: 'block'
  _key: string
  style: string
  children: Span[]
  markDefs: MarkDef[]
  listItem?: string
  level?: number
}

const BLOCK_TAGS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'UL', 'OL', 'FIGURE', 'DIV', 'SECTION', 'IMG', 'IFRAME', 'LI'])

function videoUrl(src: string | null | undefined) {
  if (!src) return undefined
  const s = src.startsWith('//') ? `https:${src}` : src
  if (/vimeo\.com|youtube\.com|youtu\.be/.test(s)) return s
  return undefined
}

export function htmlToBlocks(html: string): unknown[] {
  if (!html || !html.trim()) return []
  const dom = new JSDOM(`<body>${html}</body>`)
  const body = dom.window.document.body
  const out: unknown[] = []

  const newBlock = (style = 'normal', listItem?: string, level?: number): Block => ({
    _type: 'block',
    _key: key(),
    style,
    children: [],
    markDefs: [],
    ...(listItem ? {listItem, level: level ?? 1} : {}),
  })

  const pushBlock = (b: Block) => {
    // Merge adjacent spans and trim.
    const children: Span[] = []
    for (const c of b.children) {
      const prev = children[children.length - 1]
      if (prev && prev.marks.join() === c.marks.join()) prev.text += c.text
      else children.push({...c})
    }
    if (children.length) {
      children[0].text = children[0].text.replace(/^[ \t]+/, '')
      const last = children[children.length - 1]
      last.text = last.text.replace(/[ \t]+$/, '')
    }
    const text = children.map((c) => c.text).join('').trim()
    if (!text) return
    b.children = children.filter((c) => c.text.length)
    const usedMarks = new Set(b.children.flatMap((c) => c.marks))
    b.markDefs = b.markDefs.filter((m) => usedMarks.has(m._key))
    out.push(b)
  }

  const inline = (node: Node, block: Block, marks: string[]) => {
    if (node.nodeType === 3) {
      const text = (node.textContent ?? '').replace(/[​-‍﻿]/g, '').replace(/ /g, ' ').replace(/\s+/g, ' ')
      if (text) block.children.push({_type: 'span', _key: key(), text, marks: [...marks]})
      return
    }
    if (node.nodeType !== 1) return
    const el = node as Element
    const tag = el.tagName
    if (tag === 'BR') {
      block.children.push({_type: 'span', _key: key(), text: '\n', marks: [...marks]})
      return
    }
    let next = marks
    if (tag === 'STRONG' || tag === 'B') next = [...marks, 'strong']
    else if (tag === 'EM' || tag === 'I') next = [...marks, 'em']
    else if (tag === 'U') next = [...marks, 'underline']
    else if (tag === 'A') {
      const href = el.getAttribute('href')
      if (href && href !== '#') {
        const k = key()
        block.markDefs.push({_type: 'link', _key: k, href: normalizeHref(href), blank: el.getAttribute('target') === '_blank'})
        next = [...marks, k]
      }
    } else if (tag === 'SPAN') {
      const cls = el.getAttribute('class') ?? ''
      const color = /text-(pink|purple|yellow|blue|red)/.exec(cls)?.[1]
      if (color) {
        const k = key()
        block.markDefs.push({_type: 'highlight', _key: k, color})
        next = [...marks, k]
      }
    }
    el.childNodes.forEach((c) => inline(c, block, next))
  }

  const walk = (node: Node, listDepth = 0, listType?: string) => {
    if (node.nodeType === 3) {
      const text = clean(node.textContent)
      if (text) {
        const b = newBlock()
        inline(node, b, [])
        pushBlock(b)
      }
      return
    }
    if (node.nodeType !== 1) return
    const el = node as Element
    const tag = el.tagName
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG'].includes(tag)) return

    if (/^H[1-6]$/.test(tag)) {
      const level = Number(tag[1])
      const style = level <= 2 ? 'h2' : `h${Math.min(level, 5)}`
      const b = newBlock(style)
      el.childNodes.forEach((c) => inline(c, b, []))
      pushBlock(b)
      return
    }
    if (tag === 'P' || tag === 'BLOCKQUOTE') {
      // Paragraphs that only contain an image or embed.
      const onlyImg = el.querySelector('img') && !clean(el.textContent)
      if (onlyImg) {
        el.querySelectorAll('img').forEach((i) => walk(i))
        return
      }
      const b = newBlock(tag === 'BLOCKQUOTE' ? 'blockquote' : 'normal')
      el.childNodes.forEach((c) => inline(c, b, []))
      pushBlock(b)
      return
    }
    if (tag === 'UL' || tag === 'OL') {
      el.childNodes.forEach((c) => walk(c, listDepth + 1, tag === 'UL' ? 'bullet' : 'number'))
      return
    }
    if (tag === 'LI') {
      const b = newBlock('normal', listType ?? 'bullet', Math.max(1, listDepth))
      const nested: Element[] = []
      el.childNodes.forEach((c) => {
        if (c.nodeType === 1 && ['UL', 'OL'].includes((c as Element).tagName)) nested.push(c as Element)
        else inline(c, b, [])
      })
      pushBlock(b)
      nested.forEach((n) => walk(n, listDepth, listType))
      return
    }
    if (tag === 'IMG') {
      const fig = img(el.getAttribute('src'), el.getAttribute('alt') ?? undefined)
      if (fig) out.push({...fig, _key: key()})
      return
    }
    if (tag === 'IFRAME') {
      const url = videoUrl(el.getAttribute('src'))
      if (url) out.push({_type: 'videoEmbed', _key: key(), url, title: el.getAttribute('title') ?? undefined})
      return
    }
    if (tag === 'FIGURE' || tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'MAIN' || tag === 'BODY') {
      // Webflow video embeds keep the URL in data attributes.
      const embed = el.getAttribute('data-url') || el.querySelector('iframe')?.getAttribute('src')
      if (tag === 'FIGURE' && embed && videoUrl(embed)) {
        out.push({_type: 'videoEmbed', _key: key(), url: videoUrl(embed)})
        return
      }
      const hasBlockChildren = Array.from(el.children).some((c) => BLOCK_TAGS.has(c.tagName))
      if (!hasBlockChildren && tag !== 'BODY' && tag !== 'FIGURE') {
        const b = newBlock()
        el.childNodes.forEach((c) => inline(c, b, []))
        pushBlock(b)
        return
      }
      el.childNodes.forEach((c) => walk(c, listDepth, listType))
      return
    }
    // Inline element at block level.
    const b = newBlock()
    inline(el, b, [])
    pushBlock(b)
  }

  walk(body)
  return out
}

/** Load an exported Webflow page as a DOM document. */
export function loadPage(file: string) {
  return new JSDOM(fs.readFileSync(path.join(EXPORT_DIR, file), 'utf8')).window.document
}

export const innerHtml = (doc: Document, selector: string, index = 0) => doc.querySelectorAll(selector)[index]?.innerHTML ?? ''
