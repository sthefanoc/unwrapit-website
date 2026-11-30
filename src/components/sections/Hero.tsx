import {t} from '@/lib/content'
import {asColor, isDarkBg} from '../ui/colors'
import {ButtonRow} from '../ui/CtaButton'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {RichText} from '../ui/RichText'
import {Shell, type SectionProps} from './shared'
import {HeroArtwork} from './HomeArtwork'

/** Buttons stack full-width on phones, sit side by side from `sm` (Figma page heroes). */
const heroButtons = 'w-full flex-col items-stretch sm:w-auto sm:flex-row sm:items-center'

export function Hero({section, ctx, index}: SectionProps) {
  const {locale} = ctx
  const color = asColor(section.highlightColor)
  const dark = isDarkBg(section.background)
  // The first hero is the page's H1; any later hero renders an H2 so there is exactly one H1.
  const level = index === 0 ? 'h1' : 'h2'
  const style = section.backgroundColor || section.textColor ? {backgroundColor: section.backgroundColor, color: section.textColor} : undefined
  const eyebrow = t(section.eyebrow, locale)

  if (section.layout === 'split') {
    return (
      <Shell section={section} className="overflow-hidden pt-[calc(var(--header-height)+30px)] pb-[30px] lg:pt-[calc(var(--header-height)+40px)] lg:pb-10">
        <div style={style} className="absolute inset-0 -z-0" aria-hidden />
        <div className="container-site relative grid items-center gap-[34px] md:grid-cols-[minmax(0,557fr)_minmax(0,608fr)] lg:gap-[51px]">
          <div className="rise flex flex-col gap-4">
            {eyebrow ? <p className={`type-tag ${dark ? 'text-teal' : ''}`}>{eyebrow}</p> : null}
            <Heading as={level} text={t(section.heading, locale)} color={color} onDark={dark} className="type-h1 lg:leading-[1.04]" />
            <RichText value={section.body} locale={locale} onDark={dark} className="prose-unwrapit type-lead" />
            <ButtonRow links={section.buttons} locale={locale} className={`pt-4 ${heroButtons}`} />
          </div>
          {section.image ? (
            <div className="rise relative [--rise-delay:150ms]">
              <Img image={section.image} locale={locale} priority={index === 0} sizes="(min-width: 768px) 608px, 100vw" className="h-auto w-full" />
            </div>
          ) : null}
        </div>
      </Shell>
    )
  }

  const iconAbove = section.image && section.imagePosition === 'above'
  return (
    <Shell section={section} className="overflow-hidden pt-[calc(var(--header-height)+30px)] pb-[30px] lg:pt-[calc(var(--header-height)+40px)] lg:pb-10">
      <div style={style} className="absolute inset-0" aria-hidden />
      <div className="container-site relative flex flex-col items-center text-center">
        <div className="rise flex w-full max-w-[754px] flex-col items-center gap-4">
          {iconAbove ? <Img image={section.image} locale={locale} priority={index === 0} alt="" sizes="96px" className="mb-1 h-20 w-auto animate-float [animation-duration:8s] lg:h-24" /> : null}
          {eyebrow ? <p className={`type-tag ${dark ? 'text-teal' : 'text-purple'}`}>{eyebrow}</p> : null}
          <Heading as={level} text={t(section.heading, locale)} color={color} onDark={dark} className="type-h1 lg:leading-[1.04]" />
          <RichText value={section.body} locale={locale} onDark={dark} className={`prose-unwrapit type-lead ${dark ? 'text-white/80' : ''}`} />
          <ButtonRow links={section.buttons} locale={locale} className={`justify-center pt-4 ${heroButtons}`} />
        </div>
        {section.homeDesign ? (
          <div className="home-hero-art">
            <HeroArtwork />
          </div>
        ) : iconAbove ? null : section.image && section.imageBand ? (
          <div className="rise relative mt-10 w-screen [--rise-delay:200ms]">
            <div className="hero-band absolute inset-0" aria-hidden />
            <Img image={section.image} locale={locale} priority={index === 0} sizes="(min-width: 1024px) 1100px, 100vw" className="relative mx-auto h-auto max-h-[536px] w-auto max-w-full px-5" />
          </div>
        ) : section.image ? (
          <div className="rise mt-10 w-full max-w-[870px] [--rise-delay:200ms]">
            <Img image={section.image} locale={locale} priority={index === 0} sizes="(min-width: 1024px) 870px, 100vw" className="mx-auto h-auto max-h-[560px] w-auto" />
          </div>
        ) : null}
      </div>
    </Shell>
  )
}
