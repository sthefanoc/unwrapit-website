import Link from 'next/link'
import {PortableText, type PortableTextComponents} from 'next-sanity'
import type {Locale} from '@/lib/i18n'
import {localePath} from '@/lib/i18n'
import {isExternal, t} from '@/lib/content'
import type {LRich} from '@/lib/types'
import {Img} from './Img'
import {VideoEmbed} from './VideoEmbed'
import {asColor, highlightOnLight, textColor} from './colors'

function components(locale: Locale, onDark: boolean): PortableTextComponents {
  return {
    marks: {
      link: ({value, children}) => {
        const href: string = value?.href ?? '#'
        if (isExternal(href) || value?.blank) {
          return (
            <a href={href} target={value?.blank || /^https?:/.test(href) ? '_blank' : undefined} rel="noopener noreferrer">
              {children}
            </a>
          )
        }
        if (href.startsWith('#')) return <a href={href}>{children}</a>
        return <Link href={localePath(locale, href)}>{children}</Link>
      },
      highlight: ({value, children}) => {
        const color = asColor(value?.color)
        return <span className={onDark ? textColor[color] : highlightOnLight[color]}>{children}</span>
      },
      underline: ({children}) => <span className="underline">{children}</span>,
    },
    types: {
      figure: ({value}) => (
        <figure className="my-8">
          <Img image={value} locale={locale} sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full" />
        </figure>
      ),
      videoEmbed: ({value}) => <VideoEmbed url={value?.url} title={value?.title} className="my-8" />,
    },
  }
}

export function RichText({value, locale, className = 'prose-unwrapit', onDark = false}: {value: LRich; locale: Locale; className?: string; onDark?: boolean}) {
  const blocks = t(value, locale)
  if (!blocks?.length) return null
  return (
    <div className={className}>
      <PortableText value={blocks} components={components(locale, onDark)} />
    </div>
  )
}
