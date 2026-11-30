import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {giftCategoryQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {stripMarks, t} from '@/lib/content'
import {withDocOverrides} from '@/lib/templates'
import {Sections} from '@/components/sections/SectionRenderer'
import {GiftCard} from '@/components/sections/GiftCatalog'
import {GiftCategoryGrid} from '@/components/sections/Cards'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'
import {Heading} from '@/components/ui/Heading'
import {Img} from '@/components/ui/Img'
import {RichText} from '@/components/ui/RichText'
import {Reveal} from '@/components/ui/Reveal'
import {ActionButton} from '@/components/ui/ActionButton'
import {buttonClass} from '@/components/ui/CtaButton'
import {JsonLd} from '@/components/seo/JsonLd'
import {PaginatedGrid} from '@/components/ui/PaginatedGrid'
import {articleBody} from '@/components/templates/ArticleHeader'
import {siteUrl} from '@/lib/site'
import {localePath} from '@/lib/i18n'

export const generateStaticParams = () => staticSlugs('giftCategory')
const load = (slug: string) => sanityFetch<any>(giftCategoryQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/gift-ideas/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({locale, path: `/gift-ideas/${slug}`, title: doc.title, description: doc.summary, image: doc.heroImage ?? doc.image, seo: doc.seo, localized: doc.title})
}

export default async function GiftCategoryPage({params}: PageProps<'/[locale]/gift-ideas/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const {locale, labels} = ctx
  const doc = await load(slug)
  if (!doc) notFound()
  const title = t(doc.heading, locale) ?? t(doc.title, locale) ?? ''

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: stripMarks(title),
    itemListElement: (doc.gifts ?? [])
      .filter((g: any) => g.hasPage !== false)
      .map((g: any, i: number) => ({'@type': 'ListItem', position: i + 1, name: t(g.title, locale), url: `${siteUrl()}${localePath(locale, `/gift-idea/${g.slug}`)}`})),
  }

  return (
    <>
      <JsonLd data={itemList} />
      <section className="pt-[calc(var(--header-height)+30px)] pb-[30px] lg:pt-[calc(var(--header-height)+40px)] lg:pb-10">
        <div className="container-site">
          <Reveal className="mx-auto flex max-w-[997px] flex-col items-center gap-4 text-center">
            {(doc.icon ?? doc.heroImage) ? <Img image={doc.icon ?? doc.heroImage} locale={locale} alt="" priority sizes="96px" className="mb-1 h-20 w-auto animate-float [animation-duration:8s] lg:h-24" /> : null}
            <Breadcrumbs
              className="sr-only"
              locale={locale}
              items={[
                {name: t(labels.home, locale) ?? 'Home', path: '/'},
                {name: stripMarks(t(labels.giftIdeas, locale) ?? 'Gift ideas'), path: '/gift-ideas'},
                {name: t(doc.title, locale) ?? '', path: `/gift-ideas/${slug}`},
              ]}
            />
            <Heading as="h1" text={title} color="pink" className="type-h1 lg:leading-[1.04]" />
            <RichText value={doc.summary} locale={locale} className="prose-unwrapit max-w-[531px] type-lead" />
            <div className="flex w-full flex-col items-stretch justify-center gap-3 pt-4 sm:w-auto sm:flex-row sm:items-center">
              {doc.ctaType !== 'demo' && (
                <ActionButton action="experience" className={buttonClass({style: 'primary', color: 'pink'})} event="experience_unwrapit_click">
                  {t(labels.experienceUnwrapit, locale) ?? 'Experience Unwrapit'}
                </ActionButton>
              )}
              <ActionButton action="demo" className={buttonClass({style: 'secondary', color: 'pink'})} event="book_demo_click">
                {t(labels.bookDemo, locale) ?? 'Book a Demo'}
              </ActionButton>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-[30px] lg:py-10" aria-labelledby="gifts-heading">
        <div className="container-site">
          <Heading id="gifts-heading" text={t(doc.giftsHeading, locale) ?? t(labels.giftIdeas, locale) ?? 'Gift Ideas'} color="pink" className="type-h3 mb-5 text-center lg:type-h2 lg:mb-[30px]" />
          {doc.gifts?.length ? (
            <div className="mx-auto max-w-[1104px]">
              <PaginatedGrid pageSize={9} columns={3}>
                {doc.gifts.map((g: any) => (
                  <GiftCard key={g._id} g={g} locale={locale} labels={labels} />
                ))}
              </PaginatedGrid>
            </div>
          ) : (
            <p className="text-center type-lead">{t(labels.noGifts, locale)}</p>
          )}
        </div>
      </section>

      {t(doc.description, locale)?.length ? (
        <section className="py-[30px] lg:py-10">
          <div className="container-site">
            <RichText value={doc.description} locale={locale} className={`${articleBody} [&_h2]:mt-0 [&_h2]:mb-5 [&_h2]:text-center [&_h2]:type-h4 [&_h2]:normal-case lg:[&_h2]:mb-[30px] lg:[&_h2]:type-h3`} />
          </div>
        </section>
      ) : null}

      {doc.related?.length ? (
        <section className="py-[30px] lg:py-10" aria-labelledby="related-heading">
          <div className="container-site">
            <Heading id="related-heading" text={t(labels.relatedCategories, locale) ?? 'Explore more ideas'} color="purple" className="type-h6 mb-5 text-center font-normal lg:type-h3" />
            <GiftCategoryGrid items={doc.related.filter(Boolean)} locale={locale} />
          </div>
        </section>
      ) : null}

      <Sections sections={withDocOverrides([...(doc.sections ?? []), ...(doc.templateSections ?? [])], doc, {faqs: doc.faqs, labels})} ctx={ctx} indexOffset={1} />
    </>
  )
}
