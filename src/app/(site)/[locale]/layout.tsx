import type {Metadata, Viewport} from 'next'
import {Archivo} from 'next/font/google'
import {notFound} from 'next/navigation'
import '../../globals.css'
import '../../home.css'
import {getLocale, isLocaleRouteId, localePath, locales} from '@/lib/i18n'
import {resolveHref, t} from '@/lib/content'
import {getLayout, siteUrl} from '@/lib/site'
import {organizationJsonLd} from '@/lib/seo'
import {Header, type NavItem} from '@/components/layout/Header'
import {Footer} from '@/components/layout/Footer'
import {LanguageSwitcher} from '@/components/layout/LanguageSwitcher'
import {SiteActionsProvider} from '@/components/layout/SiteActions'
import {CookieNotice} from '@/components/layout/CookieNotice'
import {ui} from '@/lib/ui-strings'
import {ThirdPartyScripts} from '@/components/layout/ThirdPartyScripts'
import {JsonLd} from '@/components/seo/JsonLd'
import {CtaButton} from '@/components/ui/CtaButton'
import {RevealReady} from '@/components/ui/Reveal'
import {Heading} from '@/components/ui/Heading'
import {RichText} from '@/components/ui/RichText'
import {SanityForm} from '@/components/forms/SanityForm'
import {BulletList} from '@/components/sections/FormSection'

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  // Variable font: covers every weight in the design system (200 Extra Light → 500 Medium).
  variable: '--font-archivo',
  display: 'swap',
})

export function generateStaticParams() {
  return locales.map((l) => ({locale: l.routeId}))
}

export const viewport: Viewport = {
  themeColor: '#f6fffb',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata({params}: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const locale = getLocale((await params).locale)
  const {settings} = await getLayout()
  return {
    metadataBase: new URL(siteUrl()),
    applicationName: settings.siteName ?? 'Unwrapit',
    title: t(settings.defaultTitle, locale) ?? 'Unwrapit',
    description: t(settings.defaultDescription, locale),
    formatDetection: {telephone: false},
    other: {'llms-txt': '/llms.txt'},
  }
}

export default async function LocaleLayout({children, params}: LayoutProps<'/[locale]'>) {
  const {locale: localeId} = await params
  if (!isLocaleRouteId(localeId)) notFound()
  const locale = getLocale(localeId)
  const layout = await getLayout()
  const {settings, navigation: nav, useCases, articleCollections, labels} = layout

  const items: NavItem[] = (nav.header ?? []).map((item: any) => {
    const auto =
      item.autoChildren === 'useCases'
        ? useCases.map((u) => ({key: u._id, label: t(u.menuLabel, locale) ?? t(u.title, locale) ?? '', href: localePath(locale, `/use-cases/${u.slug}`)}))
        : item.autoChildren === 'articleCollections'
          ? articleCollections.map((c) => ({key: c._id, label: t(c.title, locale) ?? '', href: localePath(locale, `/corporate-gifting-101/${c.slug}`)}))
          : []
    const manual = (item.children ?? []).map((c: any) => ({key: c._key, label: t(c.label, locale) ?? '', href: resolveHref(c, locale)}))
    return {key: item._key, label: t(item.link?.label, locale) ?? '', href: resolveHref(item.link, locale), children: [...auto, ...manual]}
  })

  const headerButtons = (nav.headerButtons ?? []).map((b: any) => <CtaButton key={b._key} link={b} locale={locale} className="min-h-11 px-5 py-2.5" />)
  const barButton = (nav.headerButtons ?? []).slice(0, 1).map((b: any) => <CtaButton key={b._key} link={b} locale={locale} className="min-h-10 rounded-xs border-0 px-4 py-2 sm:px-9" />)
  const mobileButtons = (nav.headerButtons ?? []).map((b: any) => <CtaButton key={b._key} link={b} locale={locale} className="w-full" />)

  const experienceModal = (
    <div className="grid gap-10 p-6 pt-14 md:grid-cols-2 md:p-12">
      <div className="space-y-5">
        <Heading id="experience-modal-title" as="h2" text={t(settings.experienceHeading, locale)} color="purple" className="display-2" />
        <RichText value={settings.experienceBody} locale={locale} className="prose-unwrapit type-h5" />
        <BulletList bullets={settings.experienceBullets} locale={locale} />
      </div>
      <div className="border-2 border-stroke bg-white p-6 md:p-8">
        <SanityForm form={settings.experienceForm} locale={locale} />
      </div>
    </div>
  )

  return (
    <html lang={locale.htmlLang} className={archivo.variable} suppressHydrationWarning>
      <head>
        {/* Sanity's CDN serves the LCP image on most content pages; open the connection early. */}
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-friendly site summary" />
      </head>
      <body>
        <JsonLd data={organizationJsonLd(settings, locale)} />
        <SiteActionsProvider demoUrl={settings.demoUrl} crispWebsiteId={settings.crispWebsiteId} experienceModal={experienceModal} closeLabel={t(settings.closeLabel, locale) ?? 'Close'}>
          <Header
            homeHref={localePath(locale, '/')}
            items={items}
            buttons={headerButtons}
            mobileButtons={mobileButtons}
            barButton={barButton}
            languageSwitcher={<LanguageSwitcher current={locale.routeId} label={t(labels.languageSwitcher, locale) ?? 'Language'} />}
            labels={{menu: t(nav.menuLabel, locale) ?? 'Menu', home: t(nav.mobileHomeLabel, locale) ?? 'Home', skip: t(settings.skipToContent, locale) ?? 'Skip to content'}}
          />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer layout={layout} locale={locale} />
          <RevealReady />
          <CookieNotice text={t(settings.cookieNotice, locale) ?? ''} button={t(settings.cookieButton, locale) ?? 'OK'} label={ui(locale).cookieNotice} />
        </SiteActionsProvider>
        <ThirdPartyScripts gtmId={settings.gtmId} plausibleDomain={settings.plausibleDomain} crispWebsiteId={settings.crispWebsiteId} />
      </body>
    </html>
  )
}
