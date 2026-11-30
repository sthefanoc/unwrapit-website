import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {articleCollectionQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {t} from '@/lib/content'
import {withDocOverrides} from '@/lib/templates'
import {Sections} from '@/components/sections/SectionRenderer'
import {PostCard} from '@/components/sections/Cards'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'
import {Heading} from '@/components/ui/Heading'
import {Img} from '@/components/ui/Img'
import {RichText} from '@/components/ui/RichText'
import {Reveal} from '@/components/ui/Reveal'
import {CtaButton} from '@/components/ui/CtaButton'
import {PaginatedGrid} from '@/components/ui/PaginatedGrid'

export const generateStaticParams = () => staticSlugs('articleCollection')
const load = (slug: string) => sanityFetch<any>(articleCollectionQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/corporate-gifting-101/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({locale, path: `/corporate-gifting-101/${slug}`, title: doc.title, description: doc.description, image: doc.heroImage, seo: doc.seo, localized: doc.title})
}

export default async function CollectionPage({params}: PageProps<'/[locale]/corporate-gifting-101/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const {locale, labels} = ctx
  const doc = await load(slug)
  if (!doc) notFound()
  return (
    <>
      <section className="pt-[calc(var(--header-height)+3rem)] pb-16">
        <div className="container-site grid items-center gap-12 md:grid-cols-2">
          <Reveal className="flex flex-col gap-4">
            <Breadcrumbs
              locale={locale}
              items={[
                {name: t(labels.home, locale) ?? 'Home', path: '/'},
                {name: t(labels.cg101Label, locale) ?? 'Corporate Gifting 101', path: '/corporate-gifting-101'},
                {name: t(doc.title, locale) ?? '', path: `/corporate-gifting-101/${slug}`},
              ]}
            />
            <p className="type-tag">{t(labels.cg101Label, locale)}</p>
            <Heading as="h1" text={t(doc.title, locale)} color="purple" className="type-h1 lg:leading-[1.04]" />
            <RichText value={doc.description} locale={locale} className="prose-unwrapit type-lead" />
          </Reveal>
          {doc.heroImage ? (
            <Reveal delay={150}>
              <Img image={doc.heroImage} locale={locale} priority className="h-auto w-full" sizes="(min-width: 768px) 50vw, 100vw" />
            </Reveal>
          ) : null}
        </div>
      </section>
      <section className="py-[30px] lg:py-10">
        <div className="container-site">
          <PaginatedGrid pageSize={6}>
            {(doc.articles ?? []).map((p: any, i: number) => (
              <PostCard key={p._id} p={p} locale={locale} labels={labels} basePath="/article" index={i} wide />
            ))}
          </PaginatedGrid>
        </div>
      </section>
      {t(doc.conversionHeading, locale) ? (
        <section className="py-16">
          <Reveal className="container-site max-w-3xl space-y-5 text-center">
            <Heading text={t(doc.conversionHeading, locale)} color="purple" className="display-2" />
            <RichText value={doc.conversionBody} locale={locale} className="prose-unwrapit type-h5" />
            {doc.conversionButton ? <CtaButton link={doc.conversionButton} locale={locale} /> : null}
          </Reveal>
        </section>
      ) : null}
      <Sections sections={withDocOverrides([...(doc.sections ?? []), ...(doc.templateSections ?? [])], doc, {labels})} ctx={ctx} indexOffset={1} />
    </>
  )
}
