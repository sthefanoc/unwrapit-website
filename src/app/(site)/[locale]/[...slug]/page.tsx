import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {pageQuery} from '@/sanity/queries'
import {getCtx} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {stripMarks, t} from '@/lib/content'
import {locales} from '@/lib/i18n'
import {Sections} from '@/components/sections/SectionRenderer'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'

export async function generateStaticParams() {
  const slugs = (await sanityFetch<string[] | null>(`*[_type == "page" && defined(slug.current) && slug.current != "home"].slug.current`)) ?? []
  const list = slugs.length ? slugs : ['__placeholder']
  return locales.flatMap((l) => list.map((s) => ({locale: l.routeId, slug: s.split('/')})))
}

const load = (slug: string[]) => sanityFetch<any>(pageQuery, {slug: slug.join('/')})

export async function generateMetadata({params}: PageProps<'/[locale]/[...slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const page = await load(slug)
  if (!page) return {title: 'Not found', robots: {index: false}}
  return buildMetadata({locale, path: `/${page.slug}`, title: page.title, seo: page.seo, localized: page.seo?.title ?? page.title})
}

export default async function Page({params}: PageProps<'/[locale]/[...slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const page = await load(slug)
  if (!page) notFound()
  const crumbs = [{name: t(ctx.labels.home, ctx.locale) ?? 'Home', path: '/'}]
  if (page.parent) crumbs.push({name: t(page.parent.title, ctx.locale) ?? '', path: `/${page.parent.slug}`})
  crumbs.push({name: stripMarks(t(page.title, ctx.locale)), path: `/${page.slug}`})
  return (
    <>
      <Sections sections={page.sections} ctx={ctx} />
      <div className="sr-only">
        <Breadcrumbs items={crumbs} locale={ctx.locale} />
      </div>
    </>
  )
}
