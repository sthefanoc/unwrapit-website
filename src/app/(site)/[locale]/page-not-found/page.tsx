import type {Metadata} from 'next'
import {getLocale} from '@/lib/i18n'
import {getLayout} from '@/lib/site'
import {stripMarks, t} from '@/lib/content'
import {NotFoundContent} from '../not-found'

/**
 * Static copy of the 404 page. The Proxy serves this HTML with a real `404` status for
 * unknown URLs (see src/proxy.ts); it is never linked or indexed.
 */
export async function generateMetadata({params}: PageProps<'/[locale]/page-not-found'>): Promise<Metadata> {
  const locale = getLocale((await params).locale)
  const {settings} = await getLayout()
  const title = stripMarks(t(settings.notFoundTitle, locale) ?? 'Page not found')
  return {title: `${title} | ${settings.siteName ?? 'Unwrapit'}`, robots: {index: false, follow: false}}
}

export default async function PageNotFound({params}: PageProps<'/[locale]/page-not-found'>) {
  return <NotFoundContent locale={getLocale((await params).locale)} />
}
