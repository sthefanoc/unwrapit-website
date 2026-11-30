import 'server-only'
import {sanityFetch} from '@/sanity/lib/fetch'
import {slugsQuery} from '@/sanity/queries'
import {getLocale, locales} from './i18n'
import {getLayout} from './site'
import type {Ctx} from '@/components/sections/shared'

export async function getCtx(localeId: string): Promise<Ctx> {
  const {labels} = await getLayout()
  return {locale: getLocale(localeId), labels}
}

/**
 * Static params for a collection route. Cache Components requires at least one entry,
 * so an empty dataset yields a placeholder that resolves to a 404.
 */
export async function staticSlugs(type: string) {
  const slugs = (await sanityFetch<string[] | null>(slugsQuery, {type})) ?? []
  const list = slugs.length ? slugs : ['__placeholder']
  return locales.flatMap((l) => list.map((slug) => ({locale: l.routeId, slug})))
}
