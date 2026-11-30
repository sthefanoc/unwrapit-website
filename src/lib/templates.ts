import type {Section} from './types'

const actionLink = (kind: 'demo' | 'experience', style: 'primary' | 'secondary', label: string) => ({
  _key: `${kind}-${style}`,
  _type: 'link',
  kind,
  style,
  color: 'pink',
  label: {en: label === 'demo' ? 'Book a Demo' : 'Experience Unwrapit'},
})

/**
 * Prepares the shared "after content" sections of a collection template for one document:
 * - CTA banners use the document's own CTA heading/text/buttons when it has them.
 * - An FAQ section without its own source shows the FAQs linked to the document.
 */
export function withDocOverrides(sections: Section[] | null | undefined, doc: any, opts: {faqs?: any[]; labels?: any} = {}): Section[] {
  return (sections ?? []).map((s) => {
    if (s._type === 'ctaSection' && (doc.ctaHeading?.en || doc.ctaBody?.en)) {
      const buttons =
        doc.ctaType === 'demo'
          ? [{...actionLink('demo', 'primary', 'demo'), label: opts.labels?.bookDemo ?? {en: 'Book a Demo'}}]
          : doc.ctaType === 'experience'
            ? [{...actionLink('experience', 'primary', 'experience'), label: opts.labels?.experienceUnwrapit ?? {en: 'Experience Unwrapit'}}]
            : s.buttons
      return {
        ...s,
        heading: doc.ctaHeading?.en ? doc.ctaHeading : s.heading,
        body: doc.ctaBody?.en ? {en: [{_type: 'block', _key: 'b', style: 'normal', markDefs: [], children: [{_type: 'span', _key: 's', text: doc.ctaBody.en, marks: []}]}], fr: doc.ctaBody.fr ? [{_type: 'block', _key: 'b', style: 'normal', markDefs: [], children: [{_type: 'span', _key: 's', text: doc.ctaBody.fr, marks: []}]}] : undefined} : s.body,
        buttons,
      }
    }
    if (s._type === 'faqSection' && !s.resolved?.length && opts.faqs?.length) return {...s, resolved: opts.faqs}
    return s
  })
}
