import {t} from '@/lib/content'
import {asColor, isDarkBg} from '../ui/colors'
import {ButtonRow} from '../ui/CtaButton'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {Reveal} from '../ui/Reveal'
import {RichText} from '../ui/RichText'
import {SectionHeading, Shell, headingId, type SectionProps} from './shared'
import {AppreciationArtwork, GiftChoiceArtwork, SustainabilityArtwork} from './HomeArtwork'

/** Figma feature row: H3 + copy + one coloured button beside an illustration. Phones show the image first. */
export function Split({section, ctx, index}: SectionProps) {
  const {locale} = ctx
  const dark = isDarkBg(section.background)
  const imageLeft = section.imagePosition === 'left'
  const art = section.homeDesign ? index === 2 ? <AppreciationArtwork /> : imageLeft ? <GiftChoiceArtwork /> : <SustainabilityArtwork /> : null
  return (
    <Shell section={section} labelledBy={headingId(section)} className="py-[15px] lg:py-5">
      <div className="container-site grid items-center gap-[30px] md:grid-cols-2 lg:gap-[72px]">
        <Reveal className={`flex flex-col items-start gap-3.5 ${imageLeft ? 'md:order-2' : ''}`}>
          {t(section.eyebrow, locale) ? <p className="type-tag text-purple">{t(section.eyebrow, locale)}</p> : null}
          <Heading id={headingId(section)} text={t(section.heading, locale)} color={section.homeDesign ? 'purple' : asColor(section.highlightColor)} onDark={dark} className="type-h3" />
          <RichText value={section.body} locale={locale} onDark={dark} className="prose-unwrapit" />
          <ButtonRow links={section.buttons} locale={locale} size="lg" className="w-full pt-2 max-md:[&>*]:w-full" />
        </Reveal>
        {art ? (
          <div className={imageLeft ? 'md:order-1' : ''}>{art}</div>
        ) : section.image ? (
          <Reveal delay={120} className={`group max-md:-order-1 ${imageLeft ? 'md:order-1' : ''}`}>
            <Img image={section.image} locale={locale} sizes="(min-width: 768px) 572px, 100vw" className="mx-auto h-auto max-h-[420px] w-auto max-w-full transition duration-700 ease-(--ease-out-soft) group-hover:scale-[1.02] group-hover:-rotate-[0.5deg]" />
          </Reveal>
        ) : null}
      </div>
    </Shell>
  )
}

/** Centered section title (e.g. "Event gifting benefits with Unwrapit") introducing the rows below it. */
export function SectionTitle({section, ctx}: SectionProps) {
  const dark = isDarkBg(section.background)
  if (dark) {
    return (
      <Shell section={section} className="py-14 md:py-20">
        <Reveal className="container-site text-center">
          <Heading text={t(section.heading, ctx.locale)} color={asColor(section.highlightColor)} onDark className="type-h2 mx-auto max-w-4xl" />
          {t(section.body, ctx.locale) ? <p className="mx-auto mt-4 max-w-2xl type-lead opacity-80">{t(section.body, ctx.locale)}</p> : null}
        </Reveal>
      </Shell>
    )
  }
  return (
    <Shell section={section} className="pt-[30px] pb-[10px] lg:pt-10 lg:pb-5">
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} fallbackColor="blue" className="mb-0 lg:mb-0" />
      </div>
    </Shell>
  )
}
