import type {Locale} from '@/lib/i18n'
import {t, toPlainText} from '@/lib/content'
import {Chevron} from '../ui/Chevron'
import {JsonLd} from '../seo/JsonLd'
import {Reveal} from '../ui/Reveal'
import {RichText} from '../ui/RichText'
import {SectionHeading, Shell, headingId, type SectionProps} from './shared'

export function FaqList({faqs, locale}: {faqs: any[]; locale: Locale}) {
  return (
    <div className="flex flex-col gap-3.5 lg:gap-2">
      {faqs.map((f, i) => (
        <details key={f._id ?? i} className="group border-b border-indigo" name="faq">
          <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-2.5 py-6 text-left transition-colors hover:text-purple [&::-webkit-details-marker]:hidden">
            <h3 className="font-[inherit] max-lg:font-extralight">{t(f.question, locale)}</h3>
            <Chevron dir="down" className="size-6 shrink-0 transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <div className="overflow-hidden transition-[height] duration-300 ease-(--ease-out-soft) [details:not([open])_&]:h-0 [details[open]_&]:h-auto">
            <RichText value={f.answer} locale={locale} className="prose-unwrapit max-w-[960px] pb-6 text-muted" />
          </div>
        </details>
      ))}
    </div>
  )
}

export function faqJsonLd(faqs: any[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: t(f.question, locale),
      acceptedAnswer: {'@type': 'Answer', text: toPlainText(t(f.answer, locale))},
    })),
  }
}

export function Faq({section, ctx, faqs: override}: SectionProps & {faqs?: any[]}) {
  const {locale} = ctx
  const faqs: any[] = (override ?? section.resolved ?? []).filter(Boolean)
  if (!faqs.length) return null
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <JsonLd data={faqJsonLd(faqs, locale)} />
      <div className="container-site">
        <SectionHeading section={{...section, heading: section.heading ?? {en: 'FAQ', fr: 'FAQ'}}} ctx={ctx} fallbackColor="purple" className="mb-2.5 items-start text-left lg:mb-[30px] lg:items-center lg:text-center" />
        <Reveal delay={100}>
          <FaqList faqs={faqs} locale={locale} />
        </Reveal>
      </div>
    </Shell>
  )
}
