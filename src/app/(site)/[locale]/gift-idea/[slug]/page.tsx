import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {giftIdeaQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {stripMarks, t, toPlainText} from '@/lib/content'
import {withDocOverrides} from '@/lib/templates'
import {Sections} from '@/components/sections/SectionRenderer'
import {Cta} from '@/components/sections/Cta'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'
import {Heading} from '@/components/ui/Heading'
import {Img} from '@/components/ui/Img'
import {RichText} from '@/components/ui/RichText'
import {Reveal} from '@/components/ui/Reveal'
import {JsonLd} from '@/components/seo/JsonLd'
import {articleBody} from '@/components/templates/ArticleHeader'
import {siteUrl} from '@/lib/site'
import {localePath} from '@/lib/i18n'

export const generateStaticParams = () => staticSlugs('giftIdea')
const load = (slug: string) => sanityFetch<any>(giftIdeaQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/gift-idea/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({locale, path: `/gift-idea/${slug}`, title: doc.title, description: doc.summary, image: doc.image ?? doc.heroImage, seo: doc.seo, localized: doc.title})
}

export default async function GiftIdeaPage({params}: PageProps<'/[locale]/gift-idea/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const {locale, labels} = ctx
  const doc = await load(slug)
  if (!doc) notFound()
  const title = t(doc.title, locale) ?? ''
  const category = doc.categories?.find((c: any) => c?.hasPage !== false)

  const crumbs = [
    {name: t(labels.home, locale) ?? 'Home', path: '/'},
    {name: stripMarks(t(labels.giftIdeas, locale) ?? 'Gift ideas'), path: '/gift-ideas'},
    ...(category ? [{name: t(category.title, locale) ?? '', path: `/gift-ideas/${category.slug}`}] : []),
    {name: title, path: `/gift-idea/${slug}`},
  ]

  const ctaSection = doc.ctaHeading?.en || doc.ctaBody?.en
    ? withDocOverrides([{_type: 'ctaSection', _key: 'doc-cta', variant: 'giftbox', highlightColor: 'pink', buttons: [
        {_key: 'd', kind: 'demo', style: 'secondary', color: 'pink', label: labels.bookDemo},
        {_key: 'e', kind: 'experience', style: 'primary', color: 'pink', label: labels.experienceUnwrapit},
      ]}], doc, {labels})[0]
    : null

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: title,
          description: toPlainText(t(doc.description, locale) ?? t(doc.summary, locale)).slice(0, 500),
          image: doc.image?.asset?.url,
          brand: doc.vendorName ? {'@type': 'Brand', name: doc.vendorName} : undefined,
          category: doc.collection,
          url: `${siteUrl()}${localePath(locale, `/gift-idea/${slug}`)}`,
        }}
      />
      <section className="pt-(--header-height)">
        <div className="relative h-[203px] bg-layover md:h-[360px] lg:h-[516px]">
          {(doc.heroImage ?? doc.image) ? <Img image={doc.heroImage ?? doc.image} locale={locale} fill priority sizes="100vw" className="object-cover" /> : null}
          {doc.vendorLogo ? (
            <span className={`absolute -bottom-6 right-6 grid size-20 rotate-[8deg] place-items-center overflow-hidden border border-indigo bg-white transition-transform duration-500 hover:rotate-0 lg:right-24 lg:-bottom-10 lg:size-28 ${doc.vendorLogoPadding ? 'p-3' : ''}`}>
              <Img image={doc.vendorLogo} locale={locale} alt={doc.vendorName ?? ''} sizes="112px" className="size-full object-contain" />
            </span>
          ) : null}
        </div>
        <div className="container-site pt-[30px] lg:pt-[51px]">
          <Reveal className="flex flex-col gap-[30px]">
            <div className="flex flex-col gap-2.5 lg:gap-4">
              <Breadcrumbs items={crumbs} locale={locale} className="sr-only" />
              <Heading as="h1" text={title} className="type-h1 lg:leading-[1.04]" />
              {doc.website && doc.showWebsite !== false ? (
                <a href={doc.website} target="_blank" rel="noopener noreferrer nofollow" className="self-start type-cta text-pink-dark underline-offset-4 hover:underline">
                  {t(labels.viewWebsite, locale) ?? 'View website'}
                </a>
              ) : null}
              <RichText value={doc.summary} locale={locale} className="prose-unwrapit mt-2.5 type-legal lg:mt-4 lg:type-body" />
            </div>
            {(t(doc.denominations, locale) || t(doc.currencies, locale)) && (
              <dl className="grid gap-5 sm:grid-cols-2 sm:gap-[60px]">
                {[
                  [labels.denominations, doc.denominations, 'Available Gift Denominations'],
                  [labels.currencies, doc.currencies, 'Available Currencies'],
                ].map(([label, value, fallback]) =>
                  t(value as any, locale) ? (
                    <div key={fallback as string} className="flex flex-col gap-2.5">
                      <dt className="type-h4">{t(label as any, locale) ?? (fallback as string)}</dt>
                      <dd className="type-lead text-purple lg:type-h5">{t(value as any, locale)}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
            )}
          </Reveal>
        </div>
      </section>

      {t(doc.description, locale)?.length || t(doc.inspiration, locale)?.length ? (
        <section className="pt-[30px] pb-[30px]">
          <div className="container-site">
            <div className="flex flex-col gap-[30px] border-t-2 border-indigo pt-[30px] lg:gap-10">
              <RichText value={doc.description} locale={locale} className={articleBody} />
              <RichText value={doc.inspiration} locale={locale} className={articleBody} />
            </div>
          </div>
        </section>
      ) : null}

      {ctaSection ? <Cta section={ctaSection as any} ctx={ctx} index={1} /> : null}
      {/* The shared gift board shows this gift's related categories when the editor picked some. */}
      <Sections
        sections={(doc.templateSections ?? []).map((sec: any) => (sec._type === 'giftCategoryBoardSection' && doc.related?.length ? {...sec, resolved: doc.related.filter(Boolean)} : sec))}
        ctx={ctx}
        indexOffset={1}
      />
    </>
  )
}
