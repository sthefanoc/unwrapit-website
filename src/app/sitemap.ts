import type {MetadataRoute} from 'next'
import {sanityFetch} from '@/sanity/lib/fetch'
import {sitemapQuery} from '@/sanity/queries'
import {defaultLocale, locales, localePath} from '@/lib/i18n'
import {siteUrl} from '@/lib/site'

const prefix: Record<string, string> = {
  page: '',
  useCase: '/use-cases',
  giftCategory: '/gift-ideas',
  giftIdea: '/gift-idea',
  caseStudy: '/case-studies',
  newsPost: '/news',
  article: '/article',
  articleCollection: '/corporate-gifting-101',
  career: '/careers',
}

const priority: Record<string, number> = {page: 0.8, useCase: 0.9, giftCategory: 0.7, giftIdea: 0.6, caseStudy: 0.7, newsPost: 0.5, article: 0.7, articleCollection: 0.6, career: 0.4}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const docs = (await sanityFetch<{_type: string; _updatedAt?: string; slug: string; hasFrench: boolean}[] | null>(sitemapQuery)) ?? []
  const base = siteUrl()
  return docs.map((d) => {
    const path = d._type === 'page' && d.slug === 'home' ? '/' : `${prefix[d._type]}/${d.slug}`
    // Only advertise the French alternate once the document is actually translated.
    const languages = d.hasFrench ? Object.fromEntries(locales.map((l) => [l.hreflang, `${base}${localePath(l, path)}`])) : undefined
    return {
      url: `${base}${localePath(defaultLocale, path)}`,
      lastModified: d._updatedAt ? new Date(d._updatedAt) : undefined,
      changeFrequency: d._type === 'newsPost' || d._type === 'article' ? 'monthly' : 'weekly',
      priority: path === '/' ? 1 : (priority[d._type] ?? 0.5),
      ...(languages ? {alternates: {languages}} : {}),
    }
  })
}
