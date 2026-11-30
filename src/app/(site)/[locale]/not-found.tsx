import {getLayout} from '@/lib/site'
import {defaultLocale, type Locale} from '@/lib/i18n'
import {t} from '@/lib/content'
import {Heading} from '@/components/ui/Heading'
import {CtaButton} from '@/components/ui/CtaButton'

/** 404 content. `not-found` itself gets no params, so the Proxy serves /[locale]/page-not-found instead. */
export async function NotFoundContent({locale}: {locale: Locale}) {
  const {settings} = await getLayout()
  return (
    <section className="grid min-h-[70vh] place-items-center pt-(--header-height)">
      <div className="container-site max-w-2xl space-y-6 text-center">
        <p className="text-8xl font-light tracking-tighter text-pink" aria-hidden>
          404
        </p>
        <Heading as="h1" text={t(settings.notFoundTitle, locale) ?? 'Page not *found*'} className="display-2" />
        <p className="type-h5 text-muted">{t(settings.notFoundBody, locale)}</p>
        <CtaButton link={settings.notFoundButton ?? {kind: 'href', href: '/', label: {en: 'Home'}, style: 'primary', color: 'pink'}} locale={locale} />
      </div>
    </section>
  )
}

export default function NotFound() {
  return <NotFoundContent locale={defaultLocale} />
}
