import type {Metadata} from 'next'
import {defaultLocale, locales, localePath, type Locale} from './i18n'
import {stripMarks, t, toPlainText, truncate} from './content'
import {getLayout, siteUrl} from './site'
import type {LRich, LString, SanityImage} from './types'

type SeoInput = {
  locale: Locale
  path: string
  title?: LString
  description?: LString | LRich | string
  image?: SanityImage
  seo?: {title?: LString; description?: LString; image?: SanityImage; noIndex?: boolean} | null
  /**
   * The document's main localized field (usually its title). French alternates are only
   * advertised, and French pages only indexed, once this field has a French value.
   */
  localized?: {en?: unknown; fr?: unknown} | null
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
}

const imageUrl = (img: SanityImage) => {
  const url = img?.asset?.url
  if (!url) return undefined
  return url.startsWith('https://cdn.sanity.io/') ? `${url}?w=1200&h=630&fit=crop&auto=format` : url.startsWith('http') ? url : undefined
}

export async function buildMetadata(input: SeoInput): Promise<Metadata> {
  const {settings} = await getLayout()
  const {locale, path} = input
  const base = siteUrl()
  const rawTitle = t(input.seo?.title, locale) ?? stripMarks(t(input.title, locale)) ?? t(settings.defaultTitle, locale) ?? 'Unwrapit'
  const descriptionValue =
    t(input.seo?.description, locale) ??
    (typeof input.description === 'string'
      ? input.description
      : Array.isArray(t(input.description as LRich, locale))
        ? toPlainText(t(input.description as LRich, locale))
        : (t(input.description as LString, locale) as string | undefined)) ??
    t(settings.defaultDescription, locale)
  const description = descriptionValue ? truncate(descriptionValue, 160) : undefined
  const suffix = settings.titleTemplate ?? ' | Unwrapit'
  const title = rawTitle.includes('Unwrapit') ? rawTitle : `${rawTitle}${suffix}`

  const hasFrench = Boolean(input.localized?.fr)
  const untranslated = locale.fieldId !== 'en' && !hasFrench
  const noIndex = Boolean(input.seo?.noIndex) || untranslated
  const canonicalLocale = untranslated ? defaultLocale : locale
  const canonical = `${base}${localePath(canonicalLocale, path)}`

  const languages: Record<string, string> = {}
  if (hasFrench) {
    for (const l of locales) languages[l.hreflang] = `${base}${localePath(l, path)}`
  } else {
    languages[defaultLocale.hreflang] = `${base}${localePath(defaultLocale, path)}`
  }
  languages['x-default'] = `${base}${localePath(defaultLocale, path)}`

  const ogImage = imageUrl(input.seo?.image) ?? imageUrl(input.image) ?? imageUrl(settings.defaultShareImage)

  return {
    title: {absolute: title},
    description,
    alternates: {canonical, languages},
    robots: noIndex ? {index: false, follow: true} : {index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1},
    openGraph: {
      type: input.type ?? 'website',
      url: canonical,
      siteName: settings.siteName ?? 'Unwrapit',
      title,
      description,
      locale: locale.hreflang.replace('-', '_'),
      alternateLocale: locales.filter((l) => l !== locale).map((l) => l.hreflang.replace('-', '_')),
      ...(ogImage ? {images: [{url: ogImage, width: 1200, height: 630, alt: rawTitle}]} : {}),
      ...(input.publishedTime ? {publishedTime: input.publishedTime} : {}),
      ...(input.modifiedTime ? {modifiedTime: input.modifiedTime} : {}),
    },
    twitter: {card: 'summary_large_image', title, description, ...(ogImage ? {images: [ogImage]} : {})},
  }
}

/* ------------------------------- JSON-LD -------------------------------- */

export function organizationJsonLd(settings: any, locale: Locale) {
  const base = siteUrl()
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${base}/#organization`,
        name: settings.siteName ?? 'Unwrapit',
        legalName: settings.legalName,
        url: base,
        logo: settings.logo?.asset?.url,
        description: t(settings.aiSummary, locale) ?? t(settings.defaultDescription, locale),
        email: settings.email,
        telephone: settings.phone,
        foundingDate: settings.foundingYear ? String(settings.foundingYear) : undefined,
        address: settings.address?.street
          ? {
              '@type': 'PostalAddress',
              streetAddress: settings.address.street,
              addressLocality: settings.address.city,
              addressRegion: settings.address.region,
              postalCode: settings.address.postalCode,
              addressCountry: settings.address.country,
            }
          : undefined,
        sameAs: (settings.socialLinks ?? []).map((s: any) => s.url).filter(Boolean),
        knowsAbout: ['Corporate gifting', 'Employee recognition', 'Client appreciation gifts', 'Event gifting', 'Digital gift cards', 'Charitable giving', 'Sustainable gifts'],
      },
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: base,
        name: settings.siteName ?? 'Unwrapit',
        inLanguage: locales.map((l) => l.hreflang),
        publisher: {'@id': `${base}/#organization`},
      },
    ],
  }
}

export function breadcrumbJsonLd(items: {name: string; path: string}[], locale: Locale) {
  const base = siteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${base}${localePath(locale, item.path)}`,
    })),
  }
}

export function articleJsonLd(input: {
  type?: 'Article' | 'NewsArticle' | 'BlogPosting'
  title: string
  description?: string
  path: string
  image?: SanityImage
  publishedAt?: string
  modifiedAt?: string
  author?: string
  locale: Locale
}) {
  const base = siteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': input.type ?? 'Article',
    headline: input.title,
    description: input.description,
    image: input.image?.asset?.url ? [input.image.asset.url] : undefined,
    datePublished: input.publishedAt,
    dateModified: input.modifiedAt ?? input.publishedAt,
    inLanguage: input.locale.hreflang,
    mainEntityOfPage: `${base}${localePath(input.locale, input.path)}`,
    author: input.author ? {'@type': 'Person', name: input.author} : {'@id': `${base}/#organization`},
    publisher: {'@id': `${base}/#organization`},
  }
}
