/**
 * French (Canada) translations for the seed.
 *
 * Every localized field in the seed (`{_type: 'locale…', en}`) is looked up in a translation
 * memory, `scripts/seed/i18n/fr-ca.json`, keyed by a hash of the English text:
 *
 *   {"<hash>": {"en": "Book a demo", "fr": "Réserver une démo"}}
 *
 * Rich text is translated one block at a time. A block is flattened to a small markup so
 * bold, italics and links survive translation: <b>…</b>, <i>…</i>, <a1>…</a1> (the n-th link
 * of the block). Headings use `*asterisks*` for highlighted words; those are kept as-is.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export const TM_FILE = path.resolve(__dirname, 'i18n/fr-ca.json')

export type Memory = Record<string, {en: string; fr: string}>

export const hash = (s: string) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12)

export function loadMemory(): Memory {
  return fs.existsSync(TM_FILE) ? JSON.parse(fs.readFileSync(TM_FILE, 'utf8')) : {}
}

export function saveMemory(memory: Memory) {
  fs.mkdirSync(path.dirname(TM_FILE), {recursive: true})
  const sorted = Object.fromEntries(Object.entries(memory).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(TM_FILE, JSON.stringify(sorted, null, 1) + '\n')
}

// ---------------------------------------------------------------------------------------------
// Portable Text block <-> markup

const DECORATORS: Record<string, string> = {strong: 'b', em: 'i', underline: 'u', code: 'code', 'strike-through': 's'}
const TAG_TO_DECORATOR = Object.fromEntries(Object.entries(DECORATORS).map(([k, v]) => [v, k]))

function tagFor(mark: string, block: any): string {
  if (DECORATORS[mark]) return DECORATORS[mark]
  const index = (block.markDefs ?? []).findIndex((d: any) => d._key === mark)
  if (index === -1) throw new Error(`Unknown mark ${mark}`)
  return `a${index + 1}`
}

const escapeText = (s: string) => s.replace(/</g, '‹').replace(/>/g, '›')
const unescapeText = (s: string) => s.replace(/‹/g, '<').replace(/›/g, '>')

export function serializeBlock(block: any): string {
  return (block.children ?? [])
    .map((child: any) => {
      const tags = [...(child.marks ?? [])].map((m: string) => tagFor(m, block)).sort()
      const text = escapeText(child.text ?? '')
      if (!text) return ''
      return tags.map((t) => `<${t}>`).join('') + text + [...tags].reverse().map((t) => `</${t}>`).join('')
    })
    .join('')
}

/** Turn translated markup back into spans, reusing the English block's style, list and markDefs. */
export function parseBlock(markup: string, block: any): any {
  const children: any[] = []
  const stack: string[] = []
  const re = /<(\/?)([a-z]+\d*)>/g
  let last = 0
  const push = (text: string) => {
    if (!text) return
    const marks = stack.map((tag) => {
      if (TAG_TO_DECORATOR[tag]) return TAG_TO_DECORATOR[tag]
      const def = block.markDefs?.[Number(tag.slice(1)) - 1]
      if (!def || !/^a\d+$/.test(tag)) throw new Error(`Unknown tag <${tag}>`)
      return def._key
    })
    const prev = children.at(-1)
    if (prev && prev.marks.join() === marks.join()) prev.text += unescapeText(text)
    else children.push({_type: 'span', _key: `${block._key}-${children.length}`, text: unescapeText(text), marks})
  }
  for (let m; (m = re.exec(markup)); ) {
    push(markup.slice(last, m.index))
    last = re.lastIndex
    if (m[1]) {
      const i = stack.lastIndexOf(m[2])
      if (i === -1) throw new Error(`Unbalanced </${m[2]}>`)
      stack.splice(i, 1)
    } else stack.push(m[2])
  }
  push(markup.slice(last))
  if (stack.length) throw new Error(`Unclosed <${stack.join('>, <')}>`)
  if (!children.length) children.push({_type: 'span', _key: `${block._key}-0`, text: '', marks: []})
  return {...block, children}
}

// ---------------------------------------------------------------------------------------------
// Walking the documents

const isLocalized = (v: any) => v && typeof v === 'object' && !Array.isArray(v) && /^locale/.test(v._type ?? '') && 'en' in v

export type Unit = {id: string; en: string; context: string}

/** Every translatable piece of English, in document order, de-duplicated. */
export function collectUnits(docs: any[]): Unit[] {
  const units = new Map<string, Unit>()
  for (const doc of docs) {
    const title = typeof doc.title?.en === 'string' ? doc.title.en : (doc.name?.en ?? doc.name ?? doc._id)
    const context = `${doc._type}: ${typeof title === 'string' ? title : doc._id}`
    const add = (en: string) => {
      if (!en.trim() || !/\p{L}/u.test(en)) return
      const id = hash(en)
      if (!units.has(id)) units.set(id, {id, en, context})
    }
    const walk = (value: any): void => {
      if (Array.isArray(value)) return value.forEach(walk)
      if (!value || typeof value !== 'object') return
      if (isLocalized(value)) {
        if (value.fr !== undefined && value.fr !== '') return
        if (typeof value.en === 'string') add(value.en)
        else if (Array.isArray(value.en)) {
          for (const b of value.en) {
            if (b?._type === 'block') add(serializeBlock(b))
            else walk(b)
          }
        }
        return
      }
      Object.values(value).forEach(walk)
    }
    walk(doc)
  }
  return [...units.values()]
}

/** Fill `fr` on every localized field that has a translation. Returns how many were missing. */
export function applyMemory(docs: any[], memory: Memory) {
  let applied = 0
  const missing = new Set<string>()
  const tr = (en: string): string | undefined => {
    if (!/\p{L}/u.test(en)) return en
    const hit = memory[hash(en)]?.fr
    if (hit === undefined) missing.add(en)
    return hit
  }
  const walk = (value: any): void => {
    if (Array.isArray(value)) return value.forEach(walk)
    if (!value || typeof value !== 'object') return
    if (isLocalized(value)) {
      if (value.fr !== undefined && value.fr !== '') return
      if (typeof value.en === 'string') {
        const fr = tr(value.en)
        if (fr !== undefined) {
          value.fr = fr
          applied++
        }
      } else if (Array.isArray(value.en)) {
        for (const b of value.en) if (b?._type !== 'block') walk(b)
        let complete = true
        const fr = value.en.map((b: any) => {
          if (b?._type !== 'block') return structuredClone(b)
          const text = tr(serializeBlock(b))
          if (text === undefined) {
            complete = false
            return b
          }
          return parseBlock(text, b)
        })
        // Only use a translated body when every block is translated (no half-French articles).
        if (complete) {
          value.fr = fr
          applied++
        }
      }
      return
    }
    Object.values(value).forEach(walk)
  }
  walk(docs)
  return {applied, missing: [...missing]}
}

/** Checks a translation keeps the markup, highlights and placeholders of the English. */
export function validateTranslation(en: string, fr: string): string | null {
  if (!fr.trim()) return 'empty'
  const tags = (s: string) => (s.match(/<\/?[a-z]+\d*>/g) ?? []).sort().join()
  if (tags(en) !== tags(fr)) return `tags differ: ${tags(en)} vs ${tags(fr)}`
  const stars = (s: string) => (s.match(/\*/g) ?? []).length
  if (stars(en) !== stars(fr)) return `highlight asterisks differ (${stars(en)} vs ${stars(fr)})`
  const placeholders = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join()
  if (placeholders(en) !== placeholders(fr)) return `placeholders differ`
  try {
    parseBlock(fr, {_key: 'x', markDefs: Array.from({length: 20}, (_, i) => ({_key: `k${i}`}))})
  } catch (e) {
    return (e as Error).message
  }
  return null
}
