import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {careerQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {t, toPlainText} from '@/lib/content'
import {getLayout} from '@/lib/site'
import {Sections} from '@/components/sections/SectionRenderer'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'
import {Heading} from '@/components/ui/Heading'
import {RichText} from '@/components/ui/RichText'
import {JsonLd} from '@/components/seo/JsonLd'

export const generateStaticParams = () => staticSlugs('career')
const load = (slug: string) => sanityFetch<any>(careerQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/careers/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({locale, path: `/careers/${slug}`, title: doc.title, description: doc.summary, seo: {...doc.seo, noIndex: doc.seo?.noIndex || !doc.active}, localized: doc.title})
}

export default async function CareerPage({params}: PageProps<'/[locale]/careers/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const {locale, labels} = ctx
  const doc = await load(slug)
  if (!doc) notFound()
  const {settings} = await getLayout()
  return (
    <>
      {doc.active ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            title: t(doc.title, locale),
            description: toPlainText(t(doc.body, locale)),
            datePosted: doc.publishedAt,
            employmentType: doc.employmentType,
            hiringOrganization: {'@type': 'Organization', name: settings.siteName ?? 'Unwrapit', sameAs: settings.siteUrl},
            jobLocation: {'@type': 'Place', address: {'@type': 'PostalAddress', addressLocality: settings.address?.city, addressRegion: settings.address?.region, addressCountry: settings.address?.country}},
          }}
        />
      ) : null}
      <article className="pt-[calc(var(--header-height)+2.5rem)] pb-16">
        <div className="container-site max-w-3xl space-y-6">
          <Breadcrumbs
            locale={locale}
            items={[
              {name: t(labels.home, locale) ?? 'Home', path: '/'},
              {name: 'Careers', path: '/careers'},
              {name: t(doc.title, locale) ?? '', path: `/careers/${slug}`},
            ]}
          />
          <Heading as="h1" text={t(doc.title, locale)} className="display-1" />
          {t(doc.summary, locale) ? <p className="type-h5 text-muted">{t(doc.summary, locale)}</p> : null}
          <RichText value={doc.body} locale={locale} />
          {doc.applicationUrl && doc.active ? (
            <a href={doc.applicationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 cursor-pointer items-center border-2 border-pink-dark bg-pink-dark px-7 py-3 text-white transition hover:bg-white hover:text-pink-dark">
              {t(labels.applyNow, locale) ?? 'Apply now'}
            </a>
          ) : null}
        </div>
      </article>
      <Sections sections={doc.templateSections} ctx={ctx} indexOffset={1} />
    </>
  )
}
