import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {articleQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {t} from '@/lib/content'
import {PostTemplate} from '@/components/templates/PostTemplate'

export const generateStaticParams = () => staticSlugs('article')
const load = (slug: string) => sanityFetch<any>(articleQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/article/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({locale, path: `/article/${slug}`, title: doc.title, description: doc.excerpt, image: doc.image, seo: doc.seo, type: 'article', publishedTime: doc.publishedAt, modifiedTime: doc._updatedAt, localized: doc.title})
}

export default async function ArticlePage({params}: PageProps<'/[locale]/article/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) notFound()
  const section = doc.collection
    ? {name: t(doc.collection.title, ctx.locale) ?? '', path: `/corporate-gifting-101/${doc.collection.slug}`}
    : {name: t(ctx.labels.cg101Label, ctx.locale) ?? 'Corporate Gifting 101', path: '/corporate-gifting-101'}
  return (
    <PostTemplate
      doc={doc}
      ctx={ctx}
      basePath="/article"
      section={section}
      relatedHeading={t(ctx.labels.otherResources, ctx.locale) ?? 'Other *resources*'}
      schemaType="Article"
    />
  )
}
