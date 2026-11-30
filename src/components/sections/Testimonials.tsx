import {t} from '@/lib/content'
import {Img} from '../ui/Img'
import {SectionHeading, Shell, headingId, type SectionProps} from './shared'
import {TestimonialSlider} from './TestimonialSlider'
import type {Locale} from '@/lib/i18n'

/** Figma quote: teal rule on the left, tilted square headshot beside the name. */
export function Quote({q, locale}: {q: any; locale: Locale}) {
  const role = [t(q.jobTitle, locale), q.organization].filter(Boolean)
  return (
    <figure className="mx-auto flex max-w-[800px] flex-col items-center gap-6 lg:gap-[18px]">
      <blockquote className="w-full border-l-[6px] border-teal py-2.5 pr-2.5 pl-6 text-left text-balance">{t(q.quote, locale)}</blockquote>
      <figcaption className="flex items-center gap-4">
        <span className="size-20 shrink-0 rotate-[4deg] overflow-hidden bg-layover">
          {q.headshot ? <Img image={q.headshot} locale={locale} alt="" sizes="80px" className="size-full object-cover" /> : null}
        </span>
        <span>
          <span className="block type-lead">{q.name}</span>
          {role.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}

export function Testimonials({section, ctx}: SectionProps) {
  const {locale} = ctx
  const items: any[] = (section.resolved ?? []).filter(Boolean)
  if (!items.length) return null
  return (
    <Shell section={section} labelledBy={headingId(section)} className="overflow-hidden py-[30px] lg:py-10">
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} fallbackColor="blue" className="mb-5 items-start text-left lg:mb-5 lg:items-center lg:text-center" />
        <TestimonialSlider slides={items.map((q) => <Quote key={q._id} q={q} locale={locale} />)} />
      </div>
    </Shell>
  )
}
