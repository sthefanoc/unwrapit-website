import Link from 'next/link'
import type {Locale} from '@/lib/i18n'
import {localePath} from '@/lib/i18n'
import {breadcrumbJsonLd} from '@/lib/seo'
import {ui} from '@/lib/ui-strings'
import {JsonLd} from '../seo/JsonLd'

/** Visible breadcrumb trail + BreadcrumbList structured data. */
export function Breadcrumbs({items, locale, className = ''}: {items: {name: string; path: string}[]; locale: Locale; className?: string}) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items, locale)} />
      <nav aria-label={ui(locale).breadcrumb} className={`type-legal ${className}`}>
        <ol className="flex flex-wrap items-center gap-1.5 text-muted">
          {items.map((item, i) => (
            <li key={item.path} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {i === items.length - 1 ? (
                <span aria-current="page" className="line-clamp-1 text-indigo">
                  {item.name}
                </span>
              ) : (
                <Link href={localePath(locale, item.path)} className="transition hover:text-purple">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
