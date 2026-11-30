'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {locales, localePath, stripLocale} from '@/lib/i18n'

/** Links to the same page in every locale. Uses `hreflang` so crawlers understand the relationship. */
export function LanguageSwitcher({current, label}: {current: string; label: string}) {
  const pathname = usePathname() || '/'
  const base = stripLocale(pathname)
  return (
    <nav aria-label={label} className="flex items-center type-legal">
      {locales.map((l, i) => (
        <span key={l.routeId} className="flex items-center">
          {i > 0 && <span className="mx-1 text-stroke-dark" aria-hidden>/</span>}
          <Link
            href={localePath(l, base)}
            hrefLang={l.hreflang}
            lang={l.htmlLang}
            aria-current={l.routeId === current ? 'true' : undefined}
            aria-label={l.title}
            className={`px-1 py-1 transition-colors ${l.routeId === current ? 'font-medium text-indigo' : 'text-muted hover:text-purple'}`}
          >
            {l.short}
          </Link>
        </span>
      ))}
    </nav>
  )
}
