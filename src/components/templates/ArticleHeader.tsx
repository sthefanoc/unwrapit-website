import type {ReactNode} from 'react'
import type {Locale} from '@/lib/i18n'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {Reveal} from '../ui/Reveal'

/**
 * Figma article header (case studies, news): wide image panel, "date | source" line,
 * H1, byline and a rule underneath.
 */
export function ArticleHeader({image, locale, meta, title, byline, children}: {image?: any; locale: Locale; meta: ReactNode[]; title: string; byline?: ReactNode; children?: ReactNode}) {
  const items = meta.filter(Boolean)
  return (
    <header className="pt-[calc(var(--header-height)+12px)] lg:pt-[calc(var(--header-height)+28px)]">
      <div className="container-site">
        <div className="relative aspect-[382/220] overflow-hidden rounded-xs bg-layover lg:aspect-[1216/516]">
          {image ? <Img image={image} locale={locale} fill priority sizes="(min-width: 1440px) 1216px, 100vw" className="object-cover" /> : null}
        </div>
        <Reveal className="mt-5 flex flex-col gap-3 border-b border-indigo pb-5 lg:mt-[30px] lg:gap-4 lg:pb-[30px]">
          {items.length ? (
            <p className="flex flex-wrap items-center gap-x-4 type-legal lg:type-lead">
              {items.map((m, i) => (
                <span key={i} className={i ? 'border-l border-indigo pl-4' : ''}>
                  {m}
                </span>
              ))}
            </p>
          ) : null}
          <Heading as="h1" text={title} className="type-h3 lg:type-h2" />
          {byline ? <p className="type-legal lg:type-lead">{byline}</p> : null}
          {children}
        </Reveal>
      </div>
    </header>
  )
}

/** Article body: Figma uses small caps labels ("OBJECTIVES") for section headings and full-width image panels. */
export const articleBody =
  'prose-unwrapit type-legal lg:type-body [&_h2]:mt-10 [&_h2]:type-tag [&_h3]:mt-10 [&_h3]:type-tag [&_h2+*]:mt-5 [&_h3+*]:mt-5 [&_figure]:my-10 [&_figure_img]:w-full [&_figure_img]:rounded-xs [&_a]:font-[inherit] [&_a]:text-inherit [&_a]:decoration-1 [&_a]:underline-offset-2'
