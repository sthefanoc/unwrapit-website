import Link from 'next/link'
import type {Locale} from '@/lib/i18n'
import {localePath} from '@/lib/i18n'
import {t} from '@/lib/content'
import type {Labels} from '@/lib/types'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {RichText} from '../ui/RichText'
import {CatalogTabs} from './CatalogTabs'
import {Shell, headingId, type SectionProps} from './shared'

export function GiftCard({g, locale, labels}: {g: any; locale: Locale; labels: Labels}) {
  const href = g.hasPage !== false ? localePath(locale, `/gift-idea/${g.slug}`) : null
  const learnMore = href && g.showLearnMore !== false
  const website = g.website && g.showWebsite !== false
  return (
    <article className="group relative flex h-full flex-col rounded-xs border border-stroke bg-layover transition duration-300 ease-(--ease-out-soft) hover:-translate-y-1.5 hover:border-stroke-dark hover:shadow-[6px_6px_0_0_var(--color-yellow)]">
      <div className="relative h-[124px] shrink-0">
        <div className="absolute inset-0 overflow-hidden">
          {g.image ? <Img image={g.image} locale={locale} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw" className="object-cover transition duration-700 group-hover:scale-105" /> : null}
        </div>
        {g.vendorLogo ? (
          <span
            className={`absolute right-4 -bottom-4 z-10 size-[51px] -rotate-8 overflow-hidden border border-indigo bg-white transition duration-500 ease-(--ease-out-soft) group-hover:rotate-0 ${g.vendorLogoPadding ? 'p-1.5' : ''}`}
          >
            <Img image={g.vendorLogo} locale={locale} alt={g.vendorName ?? ''} sizes="51px" className="size-full object-contain" />
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <h3 className="pr-12 type-h5">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0">
              {t(g.title, locale)}
            </Link>
          ) : (
            t(g.title, locale)
          )}
        </h3>
        <RichText value={g.summary} locale={locale} className="line-clamp-2 type-legal sm:line-clamp-5 [&_p]:m-0" />
        {learnMore || website ? (
          <div className="mt-auto flex items-center justify-between gap-3 pt-1 type-legal">
            {learnMore ? <span className="text-purple transition group-hover:underline">{t(labels.learnMore, locale) ?? 'Learn more'} →</span> : <span />}
            {website ? (
              <a href={g.website} target="_blank" rel="noopener noreferrer nofollow" className="relative z-10 text-muted underline-offset-4 hover:text-indigo hover:underline">
                {t(labels.viewWebsite, locale) ?? 'View website'} ↗
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}

export function GiftCatalog({section, ctx}: SectionProps) {
  const {locale, labels} = ctx
  const gifts: any[] = section.gifts ?? []
  const tabs = [
    {key: 'all', label: t(section.allLabel, locale) ?? t(labels.allCategories, locale) ?? 'All', description: t(section.allDescription, locale), filter: null as string | null},
    ...(section.tabs ?? []).map((tab: any) => ({key: tab._key, label: t(tab.label, locale) ?? tab.collection, description: t(tab.description, locale), filter: tab.collection as string})),
  ]
  return (
    <Shell section={section} labelledBy={headingId(section)} className="py-10">
      <div className="container-site">
        <Heading id={headingId(section)} text={t(section.heading, locale)} color="pink" className="type-h2 mb-8 text-center lg:mb-9" />
        <CatalogTabs
          tabs={tabs.map((tab) => ({key: tab.key, label: tab.label, description: tab.description, ids: gifts.filter((g) => !tab.filter || g.collection === tab.filter).map((g) => g._id)}))}
          pageSize={section.pageSize ?? 12}
          emptyLabel={t(labels.noGifts, locale) ?? ''}
          labels={{previous: t(labels.previous, locale) ?? 'Previous', next: t(labels.next, locale) ?? 'Next'}}
          cards={Object.fromEntries(gifts.map((g) => [g._id, <GiftCard key={g._id} g={g} locale={locale} labels={labels} />]))}
        />
      </div>
    </Shell>
  )
}

