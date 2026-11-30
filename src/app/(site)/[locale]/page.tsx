import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {pageQuery} from '@/sanity/queries'
import {getCtx} from '@/lib/page-helpers'
import {buildMetadata} from '@/lib/seo'
import {HomeSections} from '@/components/sections/HomeSections'

export async function generateMetadata({params}: PageProps<'/[locale]'>): Promise<Metadata> {
  const {locale} = await getCtx((await params).locale)
  const page = await sanityFetch<any>(pageQuery, {slug: 'home'})
  if (!page) return {}
  return buildMetadata({locale, path: '/', title: page.title, seo: page.seo, localized: page.seo?.title ?? page.title})
}

export default async function HomePage({params}: PageProps<'/[locale]'>) {
  const ctx = await getCtx((await params).locale)
  const page = await sanityFetch<any>(pageQuery, {slug: 'home'})
  if (!page) notFound()
  return <HomeSections sections={page.sections ?? []} ctx={ctx} />
}
