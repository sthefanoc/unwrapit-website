import Link from 'next/link'
import type {ComponentType} from 'react'
import type {Locale} from '@/lib/i18n'
import {localePath} from '@/lib/i18n'
import {formatDate, stripMarks, t} from '@/lib/content'
import type {Labels} from '@/lib/types'
import {asColor} from '../ui/colors'
import {CtaButton} from '../ui/CtaButton'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {Reveal} from '../ui/Reveal'
import {RichText} from '../ui/RichText'
import {Carousel} from '../ui/Carousel'
import {PaginatedGrid} from '../ui/PaginatedGrid'
import {SectionHeading, Shell, headingId, type SectionProps} from './shared'
import {BirthdayIcon, ClientIcon, DigitalIcon, DonationIcon, EventIcon, SpeakerIcon, SustainableIcon, TeamIcon, VolunteerIcon} from './HomeArtwork'

/** Figma placeholder colours, used behind card images (and in place of a missing image). */
const cardColors = ['bg-yellow', 'bg-pink', 'bg-teal', 'bg-blue', 'bg-cerulean', 'bg-purple', 'bg-red']
export const cardColor = (i: number) => cardColors[i % cardColors.length]

/** Illustrations drawn for the Figma pages, used when a document has no icon uploaded in Sanity. */
const useCaseArt: Record<string, ComponentType> = {
  'event-gifting': EventIcon,
  'employee-and-team-gifting': TeamIcon,
  'client-and-prospect-gifting': ClientIcon,
}
const categoryArt: Record<string, ComponentType> = {
  'work-anniversary-and-birthday-gifts': BirthdayIcon,
  'speaker-gifts': SpeakerIcon,
  'volunteer-appreciation-gifts': VolunteerIcon,
  'sustainable-corporate-gifts': SustainableIcon,
  'donation-charity-gifts': DonationIcon,
  'digital-gifts': DigitalIcon,
}

const tile =
  'rounded-xs border border-stroke bg-layover transition duration-300 ease-(--ease-out-soft) hover:-translate-y-1 hover:border-stroke-dark'

/* ------------------------------ Use case cards ------------------------------ */

export function UseCaseCards({section, ctx}: SectionProps) {
  const {locale} = ctx
  const items: any[] = section.resolved ?? []
  if (!items.length) return null
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} fallbackColor="blue" />
        <ul className="grid gap-3 md:grid-cols-3 md:gap-5">
          {items.map((u, i) => {
            const Art = useCaseArt[u.slug]
            return (
              <Reveal as="li" key={u._id} delay={i * 80}>
                <Link
                  href={localePath(locale, `/use-cases/${u.slug}`)}
                  className={`group flex h-full items-center gap-4 px-6 py-5 md:flex-col md:gap-0 md:text-center ${tile}`}
                >
                  <span className="w-14 shrink-0 transition duration-500 group-hover:-rotate-6 group-hover:scale-110 md:w-[74px] [&_.home-artwork]:w-full">
                    {u.cardIcon ? <Img image={u.cardIcon} locale={locale} alt="" className="h-auto w-full" sizes="74px" /> : Art ? <Art /> : null}
                  </span>
                  <span>
                    <h3 className="type-h6 md:mt-4 md:type-h4">{t(u.menuLabel, locale) ?? t(u.title, locale)}</h3>
                    {t(u.cardText, locale) ? <p className="mt-1 type-legal md:mx-auto md:mt-2.5 md:max-w-[344px] md:type-body">{t(u.cardText, locale)}</p> : null}
                  </span>
                </Link>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </Shell>
  )
}

/* ---------------------------- Gift category board --------------------------- */

function CategoryTile({c, locale, className = ''}: {c: any; locale: Locale; className?: string}) {
  const Art = categoryArt[c.slug]
  const inner = (
    <>
      <span className="max-w-[200px] type-legal lg:type-body">{t(c.title, locale)}</span>
      <span className="w-10 shrink-0 transition duration-500 group-hover:scale-110 group-hover:rotate-6 lg:w-[67px] [&_.home-artwork]:w-full">
        {(c.icon ?? c.image) ? <Img image={c.icon ?? c.image} locale={locale} alt="" sizes="67px" className="aspect-square w-full object-contain" /> : Art ? <Art /> : null}
      </span>
    </>
  )
  const cls = `group flex h-full min-h-16 items-center justify-center gap-3 px-6 py-3 text-center lg:py-[18px] ${tile} ${className}`
  return c.hasPage !== false ? (
    <Link href={localePath(locale, `/gift-ideas/${c.slug}`)} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

export function GiftCategoryGrid({items, locale}: {items: any[]; locale: Locale}) {
  return (
    <ul className="mx-auto grid max-w-[824px] gap-3 sm:grid-cols-2 lg:gap-6">
      {items.map((c, i) => (
        <Reveal as="li" key={c._id} delay={(i % 6) * 60}>
          <CategoryTile c={c} locale={locale} className="lg:min-h-[103px]" />
        </Reveal>
      ))}
    </ul>
  )
}

/** "centered" = heading over a two-column grid (gift idea pages); "split" = the Figma board with the intro in the middle. */
function boardLayout(section: any): 'split' | 'centered' {
  if (section.layout === 'split' || section.layout === 'centered') return section.layout
  return section.eyebrow || section.button ? 'split' : 'centered'
}

export function GiftCategoryBoard({section, ctx}: SectionProps) {
  const {locale} = ctx
  const items: any[] = (section.resolved ?? []).filter(Boolean)

  if (boardLayout(section) === 'centered') {
    return (
      <Shell section={section} labelledBy={headingId(section)}>
        <div className="container-site">
          <Reveal className="mx-auto mb-5 flex max-w-3xl flex-col items-center gap-4 text-center lg:mb-6">
            {t(section.eyebrow, locale) ? <p className="type-tag text-purple">{t(section.eyebrow, locale)}</p> : null}
            <Heading id={headingId(section)} text={t(section.heading, locale)} color={asColor(section.highlightColor, 'blue')} className="type-h3 lg:type-h4 lg:text-[28px] lg:font-light" />
            <RichText value={section.body} locale={locale} className="prose-unwrapit type-lead max-w-[531px]" />
          </Reveal>
          {items.length ? <GiftCategoryGrid items={items} locale={locale} /> : null}
          {section.button ? (
            <div className="mt-8 flex justify-center">
              <CtaButton link={section.button} locale={locale} size="lg" />
            </div>
          ) : null}
        </div>
      </Shell>
    )
  }

  // Split board: up to three tiles either side of the intro card; phones show the intro, three tiles and the button.
  const sideCount = Math.min(3, Math.ceil(items.length / 2))
  const columns = [items.slice(0, sideCount), items.slice(sideCount, sideCount * 2)]
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site grid gap-3 lg:grid-cols-[minmax(0,302fr)_minmax(0,560fr)_minmax(0,302fr)] lg:gap-6">
        <Reveal className="mb-2 flex flex-col gap-3 lg:col-start-2 lg:row-start-1 lg:mb-0 lg:items-center lg:justify-center lg:gap-5 lg:rounded-xs lg:border lg:border-stroke lg:bg-layover lg:px-6 lg:py-10 lg:text-center">
          {t(section.eyebrow, locale) ? <p className="hidden type-tag text-purple lg:block">{t(section.eyebrow, locale)}</p> : null}
          <Heading id={headingId(section)} text={t(section.heading, locale)} color={asColor(section.highlightColor, 'purple')} className="type-h2 lg:max-w-[500px]" />
          <RichText value={section.body} locale={locale} className="prose-unwrapit type-lead lg:max-w-[364px]" />
          {section.button ? <CtaButton link={section.button} locale={locale} className="hidden lg:inline-flex" /> : null}
        </Reveal>
        {columns.map((column, ci) => (
          <ul key={ci} className={`grid gap-3 lg:row-start-1 lg:auto-rows-fr lg:gap-6 ${ci === 0 ? 'lg:col-start-1' : 'hidden lg:col-start-3 lg:grid'}`}>
            {column.map((c, i) => (
              <Reveal as="li" key={c._id} delay={i * 60} className={ci === 1 ? '' : i >= 3 ? 'hidden lg:block' : ''}>
                <CategoryTile c={c} locale={locale} />
              </Reveal>
            ))}
          </ul>
        ))}
        {section.button ? <CtaButton link={section.button} locale={locale} size="lg" className="mt-2 w-full lg:hidden" /> : null}
      </div>
    </Shell>
  )
}

/* -------------------------------- Case studies ------------------------------ */

/** Bordered card from the Figma pages: image, title, optional date/excerpt, blue "Read more". */
function StoryCard({
  href,
  external,
  image,
  locale,
  index,
  title,
  meta,
  excerpt,
  readMore,
  wide = false,
}: {
  wide?: boolean
  href: string
  external?: boolean
  image?: any
  locale: Locale
  index: number
  title?: string
  meta?: string | null
  excerpt?: string | null
  readMore: string
}) {
  return (
    <Link
      href={href}
      {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
      className="group flex h-full flex-col gap-[18px] rounded-xs border border-stroke px-6 py-[18px] transition duration-300 ease-(--ease-out-soft) hover:-translate-y-1 hover:border-stroke-dark hover:bg-white lg:py-[31px]"
    >
      <div className={`relative aspect-[344/176] overflow-hidden ${wide ? 'md:aspect-[550/175]' : ''} ${cardColor(index)}`}>
        {image ? <Img image={image} locale={locale} fill sizes="(min-width: 1024px) 560px, 90vw" className="object-cover transition duration-700 group-hover:scale-105" /> : null}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="type-h5">{title}</h3>
        {meta ? <p className="type-tag">{meta}</p> : null}
        {excerpt ? <p className="line-clamp-4 type-legal">{excerpt}</p> : null}
        <span className="mt-auto pt-2.5 type-tag text-blue-dark">
          {readMore}
          <span aria-hidden className="ml-1 inline-block transition-transform group-hover:translate-x-1">
            {external ? '↗' : '→'}
          </span>
        </span>
      </div>
    </Link>
  )
}

export function CaseStudyCard({c, locale, labels, index = 0, wide}: {c: any; locale: Locale; labels: Labels; index?: number; wide?: boolean}) {
  const href = c.linkTo === 'pdf' && c.pdfUrl ? c.pdfUrl : localePath(locale, `/case-studies/${c.slug}`)
  return (
    <StoryCard
      href={href}
      external={href.startsWith('http')}
      image={c.image}
      locale={locale}
      index={index}
      title={t(c.headline, locale) ?? t(c.title, locale)}
      readMore={t(labels.readMore, locale) ?? 'Read more'}
      wide={wide}
    />
  )
}

export function CaseStudies({section, ctx}: SectionProps) {
  const {locale, labels} = ctx
  const items: any[] = (section.resolved ?? []).filter(Boolean).slice(0, section.limit ?? 6)
  if (!items.length) return null
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c, i) => (
            <Reveal as="li" key={c._id} delay={(i % 3) * 80} className={i >= 4 ? 'hidden sm:block' : ''}>
              <CaseStudyCard c={c} locale={locale} labels={labels} index={i} />
            </Reveal>
          ))}
        </ul>
      </div>
    </Shell>
  )
}

/* -------------------------------- Logo cloud -------------------------------- */

export function LogoCloud({section, ctx}: SectionProps) {
  const {locale} = ctx
  const logos: any[] = (section.resolved ?? []).filter((l: any) => l?.logo)
  if (!logos.length) return null
  const row = (hidden = false) =>
    logos.map((l) => (
      <li key={`${l._id}-${hidden}`} aria-hidden={hidden || undefined} className="flex h-10 shrink-0 items-center">
        <Img image={l.logo} locale={locale} alt={hidden ? '' : l.name} sizes="200px" className="max-h-9 w-auto max-w-[200px] object-contain" />
      </li>
    ))
  return (
    <Shell section={section} className="overflow-hidden py-[30px] lg:py-10">
      <div className="container-site">
        {t(section.heading, locale) ? <Heading as="h2" text={t(section.heading, locale)} className="mb-[30px] text-center type-lead lg:type-h5" /> : null}
        {/* Phones scroll the logos as a marquee (Figma mobile); desktop shows them in one row when they fit. */}
        <div className={`group relative overflow-hidden ${section.marquee ? '[mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]' : 'lg:hidden'}`}>
          <ul className="flex w-max animate-marquee gap-[50px] pr-[50px] group-hover:[animation-play-state:paused]">
            {row()}
            {row(true)}
          </ul>
        </div>
        {section.marquee ? null : <ul className="hidden flex-wrap items-center justify-center gap-x-[50px] gap-y-6 lg:flex">{row()}</ul>}
      </div>
    </Shell>
  )
}

/* ------------------------------ Feature carousel ---------------------------- */

export function FeatureCarousel({section, ctx}: SectionProps) {
  const {locale} = ctx
  const items: any[] = (section.resolved ?? []).filter(Boolean)
  return (
    <Shell section={section} labelledBy={headingId(section)} className="overflow-hidden py-[30px] lg:py-10">
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} fallbackColor="pink" align="left" />
        <Carousel label={stripMarks(t(section.heading, locale))} dots>
          {items.map((f) => (
            <article key={f._id} className="flex w-[88%] shrink-0 snap-start flex-col gap-4 sm:w-[46%] lg:w-[488px]">
              <div className="relative aspect-[488/350] overflow-hidden rounded-xs bg-layover">
                {f.image ? <Img image={f.image} locale={locale} fill sizes="(min-width: 1024px) 488px, 88vw" className="object-contain p-6" /> : null}
              </div>
              <h3 className="type-h4">{t(f.title, locale)}</h3>
              <RichText value={f.body} locale={locale} className="prose-unwrapit [&>*+*]:mt-2" />
            </article>
          ))}
        </Carousel>
      </div>
    </Shell>
  )
}

/* ---------------------------------- Listing --------------------------------- */

export function PostCard({p, locale, labels, basePath, index = 0, compact = false, wide = false}: {p: any; locale: Locale; labels: Labels; basePath: string; index?: number; compact?: boolean; wide?: boolean}) {
  const href = p.externalUrl || localePath(locale, `${basePath}/${p.slug}`)
  return (
    <StoryCard
      href={href}
      external={Boolean(p.externalUrl)}
      image={p.image}
      locale={locale}
      index={index}
      title={t(p.title, locale)}
      meta={compact ? null : [formatDate(p.publishedAt, locale), p.mediaSource].filter(Boolean).join(' · ')}
      excerpt={compact ? null : t(p.excerpt, locale)}
      readMore={t(labels.readMore, locale) ?? 'Read more'}
      wide={wide}
    />
  )
}

export function Listing({section, ctx}: SectionProps) {
  const {locale, labels} = ctx
  const items: any[] = section.resolved ?? []
  const pageSize = section.pageSize ?? 6
  return (
    <Shell section={section} labelledBy={t(section.heading, locale) ? headingId(section) : undefined}>
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} />
        {!items.length ? (
          <RichText value={section.emptyState} locale={locale} className="prose-unwrapit mx-auto max-w-2xl text-center type-lead" />
        ) : section.kind === 'careers' ? (
          <ul className="border-t border-indigo">
            {items.map((c) => (
              <li key={c._id} className="border-b border-indigo">
                <Link href={localePath(locale, `/careers/${c.slug}`)} className="group flex flex-col gap-2 py-6 transition md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="type-h4 transition-colors group-hover:text-purple">{t(c.title, locale)}</h3>
                    {t(c.summary, locale) ? <p className="mt-1">{t(c.summary, locale)}</p> : null}
                  </div>
                  <span className="type-tag text-blue-dark">{t(labels.applyNow, locale) ?? 'Apply now'} →</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <PaginatedGrid pageSize={pageSize} columns={section.kind === 'caseStudies' ? 3 : 2}>
            {items.map((p, i) =>
              section.kind === 'caseStudies' ? (
                <CaseStudyCard key={p._id} c={p} locale={locale} labels={labels} index={i} />
              ) : (
                <PostCard key={p._id} p={p} locale={locale} labels={labels} basePath={section.kind === 'news' ? '/news' : '/article'} index={i} wide />
              ),
            )}
          </PaginatedGrid>
        )}
      </div>
    </Shell>
  )
}
