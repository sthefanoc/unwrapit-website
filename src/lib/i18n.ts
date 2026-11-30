/**
 * Locales.
 *
 * - `routeId` is what appears in the URL segment handled by `app/(site)/[locale]`.
 *   English has no visible prefix (the proxy rewrites `/about-us` to `/en/about-us`),
 *   so every existing Webflow URL keeps working unchanged.
 * - `fieldId` is the key used inside localized Sanity fields (`{en: '...', fr: '...'}`).
 */
export const locales = [
  {routeId: 'en', fieldId: 'en', prefix: '', hreflang: 'en', htmlLang: 'en', title: 'English', short: 'EN'},
  {routeId: 'fr-ca', fieldId: 'fr', prefix: '/fr-ca', hreflang: 'fr-CA', htmlLang: 'fr-CA', title: 'Français', short: 'FR'},
] as const

export type Locale = (typeof locales)[number]
export type LocaleRouteId = Locale['routeId']
export type LocaleFieldId = Locale['fieldId']

export const defaultLocale = locales[0]

export function getLocale(routeId: string | undefined): Locale {
  return locales.find((l) => l.routeId === routeId) ?? defaultLocale
}

export function isLocaleRouteId(value: string): value is LocaleRouteId {
  return locales.some((l) => l.routeId === value)
}

/** Build a public path for a locale: localePath(fr, '/about-us') -> '/fr-ca/about-us'. */
export function localePath(locale: Locale, path: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  if (!locale.prefix) return clean
  return clean === '/' ? locale.prefix : `${locale.prefix}${clean}`
}

/** Strip the locale prefix from a public path. */
export function stripLocale(pathname: string): string {
  for (const l of locales) {
    if (l.prefix && (pathname === l.prefix || pathname.startsWith(`${l.prefix}/`))) {
      return pathname.slice(l.prefix.length) || '/'
    }
  }
  return pathname
}
