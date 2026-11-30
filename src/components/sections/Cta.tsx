import {t} from '@/lib/content'
import type {LinkValue} from '@/lib/types'
import {asColor} from '../ui/colors'
import {ButtonRow} from '../ui/CtaButton'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {Reveal} from '../ui/Reveal'
import {RichText} from '../ui/RichText'
import {Shell, type SectionProps} from './shared'

/** The Figma banners carry a single action: keep the primary button(s) when both styles are set. */
const primaryOnly = (buttons: LinkValue[] = []) => {
  const primary = buttons.filter((b) => b?.style !== 'secondary')
  return primary.length ? primary : buttons
}

const panel = 'relative isolate overflow-hidden rounded-xs px-10 py-10 text-center lg:px-6 lg:py-[60px]'
const buttonRow = 'mt-[18px] justify-center lg:mt-5 max-lg:[&>*]:w-full'

export function Cta({section, ctx}: SectionProps) {
  const {locale} = ctx
  const color = asColor(section.highlightColor)

  if (section.variant === 'budget') {
    return (
      <Shell section={section} className="py-2.5 lg:py-5">
        <div className="container-site">
          <Reveal className={`${panel} bg-purple text-white`}>
            <Heading text={t(section.heading, locale)} color={color === 'purple' ? 'yellow' : color} onDark className="type-h2 mx-auto max-w-[558px]" />
            <RichText value={section.body} locale={locale} onDark className="prose-unwrapit mx-auto mt-3 max-w-[558px] type-lead text-white lg:mt-3.5 [&_a]:font-[inherit] [&_a]:text-inherit [&_a]:underline-offset-4" />
            <ButtonRow links={primaryOnly(section.buttons).map((b: any) => ({...b, color: 'darkpurple'}))} locale={locale} size="lg" className={buttonRow} buttonClassName="border-0" />
          </Reveal>
        </div>
      </Shell>
    )
  }

  if (section.variant === 'light') {
    return (
      <Shell section={section}>
        <div className="container-site">
          <Reveal className={`${panel} border border-stroke bg-layover`}>
            {section.image ? <Img image={section.image} locale={locale} alt="" className="mx-auto mb-6 h-20 w-auto animate-float" sizes="96px" /> : null}
            <Heading text={t(section.heading, locale)} color={color} className="type-h2 mx-auto max-w-3xl" />
            <RichText value={section.body} locale={locale} className="prose-unwrapit mx-auto mt-3.5 max-w-2xl type-lead" />
            <ButtonRow links={section.buttons} locale={locale} size="lg" className={buttonRow} />
          </Reveal>
        </div>
      </Shell>
    )
  }

  // Gift box banner (default): magenta panel, white heading with a yellow highlight.
  // Uses the darker CTA magenta so white body text meets WCAG AA (6.3:1; bright magenta is 3.3:1).
  return (
    <Shell section={section} className="py-2.5 lg:py-10">
      <div className="container-site">
        <Reveal className={`${panel} bg-pink-cta text-white`}>
          {section.homeDesign || !section.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/images/home/75a3e.svg" alt="" width={75} height={80} className="home-cta-gift mx-auto mb-6 hidden h-auto w-[75px] transition-transform duration-500 hover:animate-wiggle lg:block" />
          ) : (
            <Img image={section.image} locale={locale} alt="" className="mx-auto mb-6 hidden h-20 w-auto lg:block" sizes="96px" />
          )}
          <Heading text={t(section.heading, locale)} color={color === 'pink' ? 'yellow' : color} onDark className="type-h2 mx-auto max-w-[870px]" />
          <RichText value={section.body} locale={locale} onDark className="prose-unwrapit mx-auto mt-3 max-w-[558px] type-lead text-white lg:mt-3.5" />
          <ButtonRow links={primaryOnly(section.buttons).map((b: any) => ({...b, color: 'white'}))} locale={locale} size="lg" className={buttonRow} />
        </Reveal>
      </div>
    </Shell>
  )
}
