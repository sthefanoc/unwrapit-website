import type {ComponentType} from 'react'
import type {Section} from '@/lib/types'
import {Calculator} from './Calculator'
import {CaseStudies, FeatureCarousel, GiftCategoryBoard, Listing, LogoCloud, UseCaseCards} from './Cards'
import {Cta} from './Cta'
import {Faq} from './Faq'
import {FormSection} from './FormSection'
import {GiftCatalog} from './GiftCatalog'
import {Hero} from './Hero'
import {ContactCards, Pricing, Process, RichTextSection, Stats, Team, Videos} from './Misc'
import {SectionTitle, Split} from './Split'
import {Testimonials} from './Testimonials'
import type {Ctx, SectionProps} from './shared'

const registry: Record<string, ComponentType<SectionProps<any>>> = {
  heroSection: Hero,
  splitSection: Split,
  sectionTitle: SectionTitle,
  useCaseCardsSection: UseCaseCards,
  giftCategoryBoardSection: GiftCategoryBoard,
  caseStudiesSection: CaseStudies,
  faqSection: Faq,
  testimonialsSection: Testimonials,
  ctaSection: Cta,
  formSection: FormSection,
  logoCloudSection: LogoCloud,
  statsSection: Stats,
  videoSection: Videos,
  processSection: Process,
  featureCarouselSection: FeatureCarousel,
  pricingSection: Pricing,
  contactCardsSection: ContactCards,
  teamSection: Team,
  richTextSection: RichTextSection,
  calculatorSection: Calculator,
  giftCatalogSection: GiftCatalog,
  listingSection: Listing,
}

/**
 * Renders a page-builder array. `indexOffset` lets templates (which render their own H1)
 * make sure a hero inside appended sections doesn't produce a second H1.
 */
export function Sections({sections, ctx, indexOffset = 0}: {sections?: Section[] | null; ctx: Ctx; indexOffset?: number}) {
  if (!sections?.length) return null
  return (
    <>
      {sections.map((section, i) => {
        const Component = registry[section._type]
        if (!Component) {
          if (process.env.NODE_ENV !== 'production') console.warn(`[sections] No component for ${section._type}`)
          return null
        }
        return <Component key={section._key} section={section} ctx={ctx} index={i + indexOffset} />
      })}
    </>
  )
}
