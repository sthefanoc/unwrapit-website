import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {useCaseQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {t} from '@/lib/content'
import {Sections} from '@/components/sections/SectionRenderer'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'

export const generateStaticParams = () => staticSlugs('useCase')
const load = (slug: string) => sanityFetch<any>(useCaseQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/use-cases/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  const hero = doc.sections?.find((s: any) => s._type === 'heroSection')
  return buildMetadata({locale, path: `/use-cases/${slug}`, title: doc.title, description: doc.cardText ?? hero?.body, image: hero?.image, seo: doc.seo, localized: doc.title})
}

export default async function UseCasePage({params}: PageProps<'/[locale]/use-cases/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) notFound()
  return (
    <>
      <Sections sections={doc.sections} ctx={ctx} />
      <div className="sr-only">
        <Breadcrumbs
          locale={ctx.locale}
          items={[
            {name: t(ctx.labels.home, ctx.locale) ?? 'Home', path: '/'},
            {name: t(doc.title, ctx.locale) ?? '', path: `/use-cases/${slug}`},
          ]}
        />
      </div>
    </>
  )
}
