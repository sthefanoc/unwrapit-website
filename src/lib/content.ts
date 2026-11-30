import type {Locale} from './i18n'
import {localePath} from './i18n'
import type {LinkValue, Localized} from './types'
import type {PortableTextBlock} from 'next-sanity'

/** Pick the value for the current locale, falling back to English. */
type Picked<V> = 0 extends 1 & V ? any : NonNullable<V> extends {en?: infer T} ? T | undefined : undefined

export function t<V>(value: V, locale: Locale): Picked<V> {
  if (!value || typeof value !== 'object') return undefined as Picked<V>
  const rec = value as Record<string, unknown>
  const v = rec[locale.fieldId]
  if (v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0) && v !== '') return v as Picked<V>
  return (rec.en ?? undefined) as Picked<V>
}

/** True when the French translation of a field exists. */
export const hasTranslation = (value: Localized<unknown>, locale: Locale) =>
  locale.fieldId === 'en' || Boolean(value && (value as Record<string, unknown>)[locale.fieldId])

/** Plain text from a "*highlight*" heading string. */
export const stripMarks = (s?: string | null) => (s ?? '').replace(/\*/g, '').replace(/\s+/g, ' ').trim()

/** Plain text from portable text (for meta descriptions, JSON-LD and llms.txt). */
export function toPlainText(blocks?: PortableTextBlock[] | null): string {
  if (!blocks?.length) return ''
  return blocks
    .map((b: any) => (b._type === 'block' ? (b.children ?? []).map((c: any) => c.text).join('') : ''))
    .filter(Boolean)
    .join('\n\n')
}

/** Portable text → Markdown (used by llms-full.txt). */
export function toMarkdown(blocks?: PortableTextBlock[] | null): string {
  if (!blocks?.length) return ''
  return blocks
    .map((b: any) => {
      if (b._type !== 'block') return ''
      const defs = Object.fromEntries((b.markDefs ?? []).map((d: any) => [d._key, d]))
      const text = (b.children ?? [])
        .map((c: any) => {
          let s = c.text as string
          for (const m of c.marks ?? []) {
            if (m === 'strong') s = `**${s}**`
            else if (m === 'em') s = `_${s}_`
            else if (defs[m]?._type === 'link' && defs[m].href) s = `[${s}](${defs[m].href})`
          }
          return s
        })
        .join('')
      if (b.listItem) return `${'  '.repeat((b.level ?? 1) - 1)}${b.listItem === 'number' ? '1.' : '-'} ${text}`
      if (b.style === 'h2') return `## ${text}`
      if (b.style === 'h3') return `### ${text}`
      if (b.style === 'h4' || b.style === 'h5') return `#### ${text}`
      if (b.style === 'blockquote') return `> ${text}`
      return text
    })
    .filter(Boolean)
    .join('\n\n')
}

export function truncate(s: string, max = 160) {
  const clean = s.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}

/** Resolve a link value to an href for the current locale (actions return null). */
export function resolveHref(link: LinkValue, locale: Locale): string | null {
  if (!link) return null
  if (link.kind === 'internal') return link.internalPath ? localePath(locale, link.internalPath) : null
  if (link.kind === 'href' || !link.kind) {
    if (!link.href) return null
    return isExternal(link.href) || link.href.startsWith('#') ? link.href : localePath(locale, link.href)
  }
  return null
}

export const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || /^(mailto|tel):/.test(href)

export const formatDate = (iso: string | undefined | null, locale: Locale) =>
  iso ? new Intl.DateTimeFormat(locale.htmlLang, {year: 'numeric', month: 'long', day: 'numeric'}).format(new Date(iso)) : ''
