import {t} from '@/lib/content'
import type {Locale} from '@/lib/i18n'
import {SanityForm} from '../forms/SanityForm'
import {asColor, confettiColor} from '../ui/colors'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {Reveal} from '../ui/Reveal'
import {RichText} from '../ui/RichText'
import {Marker, Shell, headingId, type SectionProps} from './shared'

const bulletColors = ['pink', 'purple', 'yellow', 'blue', 'red'] as const

export function BulletList({bullets, locale}: {bullets?: any[]; locale: Locale}) {
  if (!bullets?.length) return null
  return (
    <ul className="grid gap-2.5">
      {bullets.map((b, i) => (
        <li key={b._key ?? i} className="flex items-center gap-2.5">
          <Marker color={confettiColor[asColor(b.color, bulletColors[i % bulletColors.length])]} index={i} />
          <RichText value={b.text} locale={locale} className="prose-unwrapit type-lead [&_p]:m-0" />
        </li>
      ))}
    </ul>
  )
}

/** Figma "Say hello" block: heading, copy and bullets beside an unboxed form. */
export function FormSection({section, ctx}: SectionProps) {
  const {locale} = ctx
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site grid items-center gap-[30px] lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-6">
          <Heading id={headingId(section)} text={t(section.heading, locale)} color={asColor(section.highlightColor, 'purple')} className="type-h2" />
          <RichText value={section.body} locale={locale} className="prose-unwrapit" />
          {!section.homeDesign && t(section.bulletsIntro, locale) ? <p className="type-h6">{t(section.bulletsIntro, locale)}</p> : null}
          <BulletList bullets={section.bullets} locale={locale} />
          <RichText value={section.aside} locale={locale} className="prose-unwrapit" />
          {section.asideImage ? (
            section.asideImageLink ? (
              <a href={section.asideImageLink} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden">
                <Img image={section.asideImage} locale={locale} className="h-auto w-full transition duration-700 group-hover:scale-105" />
              </a>
            ) : (
              <Img image={section.asideImage} locale={locale} className="h-auto w-full" />
            )
          ) : null}
        </Reveal>
        <Reveal delay={120}>
          <SanityForm form={section.homeDesign && section.form ? {...section.form, submitLabel: {en: 'Get a personalized demo', fr: 'Obtenir une démo personnalisée'}} : section.form} locale={locale} />
        </Reveal>
      </div>
    </Shell>
  )
}
