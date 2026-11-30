import Link from 'next/link'
import type {ComponentType} from 'react'
import {t} from '@/lib/content'
import {localePath} from '@/lib/i18n'
import type {Section} from '@/lib/types'
import {CtaButton} from '../ui/CtaButton'
import {Heading} from '../ui/Heading'
import {RichText} from '../ui/RichText'
import {CaseStudyCard} from './Cards'
import {Sections} from './SectionRenderer'
import {Shell, headingId, type Ctx, type SectionProps} from './shared'
import {BirthdayIcon, ClientIcon, DigitalIcon, DonationIcon, EventIcon, SpeakerIcon, SustainableIcon, TeamIcon, VolunteerIcon} from './HomeArtwork'

const occasionIcons: Record<string, ComponentType> = {
  'event-gifting': EventIcon,
  'employee-and-team-gifting': TeamIcon,
  'client-and-prospect-gifting': ClientIcon,
}
const categoryIcons: Record<string, ComponentType> = {
  'work-anniversary-and-birthday-gifts': BirthdayIcon,
  'speaker-gifts': SpeakerIcon,
  'volunteer-appreciation-gifts': VolunteerIcon,
  'sustainable-corporate-gifts': SustainableIcon,
  'donation-charity-gifts': DonationIcon,
}
const categoryOrder = [...Object.keys(categoryIcons), 'digital-gifts']

function HomeOccasions({section, ctx}: SectionProps) {
  const items = Object.keys(occasionIcons).flatMap(slug => (section.resolved ?? []).filter((item: any) => item.slug === slug))
  return <Shell section={section} labelledBy={headingId(section)}>
    <div className="container-site">
      <Heading id={headingId(section)} text={t(section.heading, ctx.locale)} color="blue" className="display-2 home-section-heading" />
      <ul className="home-occasions">
        {items.map((item: any) => {
          const Icon = occasionIcons[item.slug]
          return <li key={item._id}><Link href={localePath(ctx.locale, `/use-cases/${item.slug}`)} className="home-occasion">
            <Icon />
            <h3>{t(item.menuLabel, ctx.locale) ?? t(item.title, ctx.locale)}</h3>
            <p>{t(item.cardText, ctx.locale)}</p>
          </Link></li>
        })}
      </ul>
    </div>
  </Shell>
}

function HomeGiftBoard({section, ctx}: SectionProps) {
  const items = categoryOrder.flatMap(slug => (section.resolved ?? []).filter((item: any) => item.slug === slug))
  return <Shell section={section} labelledBy={headingId(section)}>
    <div className="container-site home-gift-board">
      <div className="home-gift-intro">
        <p className="eyebrow text-purple">{t(section.eyebrow, ctx.locale)}</p>
        <Heading id={headingId(section)} text={t(section.heading, ctx.locale)} color="purple" className="display-2" />
        <RichText value={section.body} locale={ctx.locale} className="prose-unwrapit" />
        {section.button ? <CtaButton link={section.button} locale={ctx.locale} /> : null}
      </div>
      {[items.slice(0, 3), items.slice(3, 6)].map((column, i) => <ul className={`home-gift-column home-gift-column-${i}`} key={i}>
        {column.map((item: any) => {
          const Icon = categoryIcons[item.slug]
          return <li key={item._id}><Link href={localePath(ctx.locale, `/gift-ideas/${item.slug}`)} className="home-gift-card">
            <span>{t(item.title, ctx.locale)}</span>
            {Icon ? <Icon /> : <DigitalIcon />}
          </Link></li>
        })}
      </ul>)}
    </div>
  </Shell>
}

function HomeCaseStudies({section, ctx}: SectionProps) {
  return <Shell section={section} labelledBy={headingId(section)}>
    <div className="container-site">
      <Heading id={headingId(section)} text={t(section.heading, ctx.locale)} color="pink" className="display-2 home-section-heading" />
      <div className="home-case-grid">{(section.resolved ?? []).filter(Boolean).slice(0, section.limit ?? 6).map((item: any) => <CaseStudyCard key={item._id} c={item} locale={ctx.locale} labels={ctx.labels} />)}</div>
    </div>
  </Shell>
}

/** Homepage presentation, with content, translations and actions supplied by Sanity. */
export function HomeSections({sections, ctx}: {sections: Section[]; ctx: Ctx}) {
  const order = ['heroSection', 'useCaseCardsSection', 'splitSection', 'giftCategoryBoardSection', 'formSection', 'ctaSection', 'caseStudiesSection', 'faqSection', 'testimonialsSection']
  const ordered = order.flatMap(type => sections.filter(section => section._type === type))
  // Keep any future page-builder sections visible after the designed homepage.
  ordered.push(...sections.filter(section => !order.includes(section._type) && section._type !== 'logoCloudSection'))
  return <div className="home-page">
    {ordered.map((section, index) => {
      const props = {section: {...section, homeDesign: true}, ctx, index}
      if (section._type === 'useCaseCardsSection') return <HomeOccasions key={section._key} {...props} />
      if (section._type === 'giftCategoryBoardSection') return <HomeGiftBoard key={section._key} {...props} />
      if (section._type === 'caseStudiesSection') return <HomeCaseStudies key={section._key} {...props} />
      return <Sections key={section._key} sections={[props.section]} ctx={ctx} indexOffset={index} />
    })}
  </div>
}
