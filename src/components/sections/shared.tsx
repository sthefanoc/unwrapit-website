import type {ReactNode} from 'react'
import type {Locale} from '@/lib/i18n'
import type {Labels, Section} from '@/lib/types'
import {asColor, sectionBg, type Background} from '../ui/colors'
import {Heading} from '../ui/Heading'
import {RichText} from '../ui/RichText'
import {Reveal} from '../ui/Reveal'
import {t} from '@/lib/content'

export type Ctx = {locale: Locale; labels: Labels}
export type SectionProps<T = Section> = {section: T & Section; ctx: Ctx; index: number}

export function Shell({
  section,
  children,
  className = 'py-[30px] lg:py-10',
  defaultBg = 'mint',
  as: Tag = 'section',
  labelledBy,
}: {
  section: Section
  children: ReactNode
  className?: string
  defaultBg?: Background
  as?: 'section' | 'div'
  labelledBy?: string
}) {
  const bg = (section.background as Background) || defaultBg
  return (
    <Tag id={section.anchorId || undefined} className={`relative ${sectionBg[bg] ?? sectionBg.mint} ${className} ${section.homeDesign ? `home-section home-${section._type}` : ''}`} aria-labelledby={labelledBy}>
      {children}
    </Tag>
  )
}

/**
 * Bullet marker from the Figma pages: alternating tilted bars and dots in brand colours.
 * `index` picks the shape (bar, dot, bar tilted the other way…).
 */
export function Marker({color, index = 0, className = ''}: {color: string; index?: number; className?: string}) {
  const shape = index % 3
  return (
    <span aria-hidden className={`grid size-[38px] shrink-0 place-items-center ${className}`}>
      {shape === 1 ? (
        <span className="size-6 rounded-full" style={{background: color}} />
      ) : (
        <span className="h-[15px] w-7" style={{background: color, transform: `rotate(${shape === 0 ? 24 : -30}deg)`}} />
      )}
    </span>
  )
}

/** Decorative confetti dot used for bullets and steps. */
export function Confetti({color, className = 'size-6'}: {color: string; className?: string}) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden>
      <path d="M6 9l5-5 3 6-5 3z" fill={color} />
      <path d="M18 4l4 1-1 4-4-1z" fill={color} opacity=".7" />
      <path d="M24 13l5 2-2 5-5-2z" fill={color} />
      <path d="M9 21l4-1 2 6-5 1z" fill={color} opacity=".8" />
      <circle cx="19" cy="20" r="3" fill={color} />
    </svg>
  )
}

export const headingId = (s: Section) => `h-${s._key}`

/**
 * Centered section heading from the Figma pages: H2 with an optional coloured *highlight*
 * and a lead paragraph, 40px above the content (20px on phones).
 */
export function SectionHeading({section, ctx, fallbackColor = 'pink', align = 'center', className = ''}: {section: Section; ctx: Ctx; fallbackColor?: Parameters<typeof asColor>[1]; align?: 'center' | 'left'; className?: string}) {
  const heading = t(section.heading, ctx.locale)
  const body: unknown = t(section.body, ctx.locale)
  const hasBody = Array.isArray(body) ? body.length > 0 : Boolean(body)
  if (!heading && !hasBody) return null
  return (
    <Reveal className={`mb-5 flex flex-col gap-4 lg:mb-10 ${align === 'center' ? 'items-center text-center' : ''} ${className}`}>
      {t(section.eyebrow, ctx.locale) ? <p className="type-tag text-purple">{t(section.eyebrow, ctx.locale)}</p> : null}
      <Heading id={headingId(section)} text={heading} color={asColor(section.highlightColor, fallbackColor)} className="type-h2 max-w-[870px]" />
      {typeof body === 'string' ? <p className="type-lead max-w-[685px]">{body}</p> : hasBody ? <RichText value={section.body} locale={ctx.locale} className="prose-unwrapit type-lead max-w-[685px]" /> : null}
    </Reveal>
  )
}
