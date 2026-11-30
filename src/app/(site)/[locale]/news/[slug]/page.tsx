import type {Metadata} from 'next'
import {notFound, redirect} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {newsQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {t} from '@/lib/content'
import {PostTemplate} from '@/components/templates/PostTemplate'

export const generateStaticParams = () => staticSlugs('newsPost')
const load = (slug: string) => sanityFetch<any>(newsQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/news/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({locale, path: `/news/${slug}`, title: doc.title, description: doc.excerpt, image: doc.image, seo: doc.seo, type: 'article', publishedTime: doc.publishedAt, modifiedTime: doc._updatedAt, localized: doc.title})
}

export default async function NewsPage({params}: PageProps<'/[locale]/news/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) notFound()
  // Press coverage hosted elsewhere: send visitors straight to the source.
  if (doc.externalUrl && !t(doc.body, ctx.locale)?.length) redirect(doc.externalUrl)
  return (
    <PostTemplate
      doc={doc}
      ctx={ctx}
      basePath="/news"
      section={{name: 'News & Media', path: '/news-media'}}
      relatedHeading={t(ctx.labels.otherNews, ctx.locale) ?? 'Other *news*'}
      schemaType="NewsArticle"
    />
  )
}
