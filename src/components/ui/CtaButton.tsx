import Link from 'next/link'
import type {Locale} from '@/lib/i18n'
import {isExternal, resolveHref, t} from '@/lib/content'
import type {LinkValue} from '@/lib/types'
import {ActionButton, TrackedLink} from './ActionButton'
import {asColor, buttonPrimary, buttonSecondary} from './colors'

// Figma CTAs: 2px corners, 2px inside stroke, 44px tall (58px for in-section buttons via size="lg").
const base =
  'group relative inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xs border-2 px-7 py-2.5 type-cta whitespace-nowrap transition-all duration-300 ease-(--ease-out-soft) hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60'

const sizes = {md: '', lg: 'lg:min-h-[58px]'}
export type ButtonSize = keyof typeof sizes

export function buttonClass(link: LinkValue, extra = '') {
  const color = asColor(link?.color, 'pink')
  if (link?.style === 'text')
    return `inline-flex items-center gap-1.5 font-medium underline decoration-2 underline-offset-[6px] decoration-current/30 transition hover:decoration-current ${extra}`
  return `${base} ${link?.style === 'secondary' ? `bg-transparent ${buttonSecondary[color]}` : buttonPrimary[color]} ${extra}`
}

export function CtaButton({link, locale, className = '', fallbackLabel, size = 'md'}: {link: LinkValue; locale: Locale; className?: string; fallbackLabel?: string; size?: ButtonSize}) {
  if (!link) return null
  const label = t(link.label, locale) ?? fallbackLabel
  if (!label) return null
  const cls = buttonClass(link, `${sizes[size]} ${className}`)

  if (link.kind === 'demo' || link.kind === 'experience' || link.kind === 'chat') {
    return (
      <ActionButton action={link.kind} className={cls} event={link.trackingEvent}>
        {label}
      </ActionButton>
    )
  }

  const href = resolveHref(link, locale)
  if (!href) return null
  if (isExternal(href) || link.newTab) {
    return (
      <TrackedLink href={href} className={cls} event={link.trackingEvent} newTab={link.newTab || /^https?:/.test(href)}>
        {label}
        {/^https?:/.test(href) && <span aria-hidden className="text-sm transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>}
      </TrackedLink>
    )
  }
  return (
    <Link href={href} className={cls}>
      {label}
    </Link>
  )
}

export function ButtonRow({links, locale, className = '', size, buttonClassName}: {links?: LinkValue[] | null; locale: Locale; className?: string; size?: ButtonSize; buttonClassName?: string}) {
  if (!links?.length) return null
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {links.map((l, i) => (
        <CtaButton key={l?._key ?? i} link={l} locale={locale} size={size} className={buttonClassName} />
      ))}
    </div>
  )
}
