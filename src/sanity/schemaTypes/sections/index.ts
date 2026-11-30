import {defineArrayMember, defineField, defineType} from 'sanity'
import {accentColorField, anchorField, backgroundField, headingField} from '../objects/shared'

/**
 * Page-builder sections. Every page (and the end of every collection template) is a list
 * of these, so editors can add, remove and reorder blocks without a developer.
 */

const common = [anchorField]

const plain = (value: unknown): string => {
  if (!value) return ''
  if (typeof value === 'string') return value.replace(/\*/g, '')
  return ''
}

const preview = (label: string, field = 'heading.en') => ({
  select: {title: field},
  prepare: ({title}: {title?: string}) => ({title: plain(title) || label, subtitle: label}),
})

export const heroSection = defineType({
  name: 'heroSection',
  title: 'Hero',
  type: 'object',
  fields: [
    defineField({
      name: 'layout',
      type: 'string',
      initialValue: 'centered',
      options: {list: ['centered', 'split'], layout: 'radio', direction: 'horizontal'},
    }),
    defineField({name: 'eyebrow', title: 'Eyebrow (small text above heading)', type: 'localeString'}),
    headingField('heading', 'Heading (H1)'),
    accentColorField(),
    defineField({name: 'body', title: 'Intro text', type: 'localeRichText'}),
    defineField({name: 'buttons', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'image', type: 'figure'}),
    defineField({
      name: 'imagePosition',
      title: 'Image position',
      description: 'Centered layout: "Icon above heading" shows the image as a small illustration over the title (News & Media, gift categories).',
      type: 'string',
      initialValue: 'below',
      options: {list: [{title: 'Below text', value: 'below'}, {title: 'Icon above heading', value: 'above'}], layout: 'radio', direction: 'horizontal'},
      hidden: ({parent}) => parent?.layout === 'split',
    }),
    defineField({
      name: 'imageBand',
      title: 'Gradient band behind image',
      description: 'Centered layout: shows a full-width mint gradient band behind the image (and hides the floating confetti).',
      type: 'boolean',
      initialValue: false,
    }),
    backgroundField,
    defineField({name: 'textColor', title: 'Text colour override (hex)', type: 'string'}),
    defineField({name: 'backgroundColor', title: 'Background colour override (hex)', type: 'string'}),
    ...common,
  ],
  preview: preview('Hero'),
})

export const splitSection = defineType({
  name: 'splitSection',
  title: 'Text + image',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', type: 'localeString'}),
    headingField(),
    accentColorField(),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({name: 'buttons', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'image', type: 'figure'}),
    defineField({
      name: 'imagePosition',
      type: 'string',
      initialValue: 'right',
      options: {list: ['right', 'left'], layout: 'radio', direction: 'horizontal'},
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Text + image'),
})

export const sectionTitle = defineType({
  name: 'sectionTitle',
  title: 'Section title banner',
  type: 'object',
  fields: [headingField(), accentColorField(), defineField({name: 'body', type: 'localeText'}), backgroundField, ...common],
  preview: preview('Section title'),
})

export const useCaseCardsSection = defineType({
  name: 'useCaseCardsSection',
  title: 'Use case cards',
  type: 'object',
  description: 'Shows use cases marked "Show on home page", in their display order.',
  fields: [
    headingField(),
    accentColorField(),
    defineField({
      name: 'items',
      title: 'Use cases (optional)',
      description: 'Leave empty to show every use case marked "Show on home page".',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'useCase'}]})],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Use case cards'),
})

export const giftCategoryBoardSection = defineType({
  name: 'giftCategoryBoardSection',
  title: 'Gift category board',
  type: 'object',
  fields: [
    defineField({
      name: 'layout',
      type: 'string',
      description: 'Split: text beside the tiles. Centered: heading above a two-column tile grid. If empty, boards with an eyebrow or button use Split, others Centered.',
      options: {list: ['split', 'centered'], layout: 'radio', direction: 'horizontal'},
    }),
    defineField({name: 'eyebrow', type: 'localeString'}),
    headingField(),
    accentColorField(),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({name: 'button', type: 'link'}),
    defineField({
      name: 'items',
      title: 'Categories (optional)',
      description: 'Leave empty to show categories marked "Show on home page".',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'giftCategory'}]})],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Gift category board'),
})

export const caseStudiesSection = defineType({
  name: 'caseStudiesSection',
  title: 'Case study cards',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({
      name: 'items',
      title: 'Case studies (optional)',
      description: 'Leave empty to show the most recent case studies.',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'caseStudy'}]})],
    }),
    defineField({name: 'limit', type: 'number', initialValue: 6}),
    backgroundField,
    ...common,
  ],
  preview: preview('Case studies'),
})

export const faqSection = defineType({
  name: 'faqSection',
  title: 'FAQ',
  type: 'object',
  description: 'Also outputs FAQPage structured data for search engines.',
  fields: [
    headingField(),
    accentColorField(),
    defineField({
      name: 'category',
      title: 'Show FAQs tagged with',
      type: 'reference',
      to: [{type: 'pageCategory'}],
    }),
    defineField({
      name: 'items',
      title: 'Or pick FAQs manually',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'faq'}]})],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('FAQ'),
})

export const testimonialsSection = defineType({
  name: 'testimonialsSection',
  title: 'Testimonials',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({
      name: 'items',
      title: 'Testimonials (optional)',
      description: 'Leave empty to show testimonials with a slide order.',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'testimonial'}]})],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Testimonials'),
})

export const ctaSection = defineType({
  name: 'ctaSection',
  title: 'Call to action banner',
  type: 'object',
  fields: [
    defineField({
      name: 'variant',
      type: 'string',
      initialValue: 'giftbox',
      options: {
        list: [
          {title: 'Dark banner with gift box', value: 'giftbox'},
          {title: 'Purple budget banner', value: 'budget'},
          {title: 'Light', value: 'light'},
        ],
      },
    }),
    headingField(),
    accentColorField(),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({name: 'buttons', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'image', type: 'figure', description: 'Defaults to the gift box illustration.'}),
    ...common,
  ],
  preview: preview('Call to action'),
})

export const formSection = defineType({
  name: 'formSection',
  title: 'Form',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({name: 'bulletsIntro', title: 'Text above bullets', type: 'localeString'}),
    defineField({name: 'bullets', type: 'array', of: [defineArrayMember({type: 'bullet'})]}),
    defineField({name: 'aside', title: 'Extra content below text', type: 'localeRichText'}),
    defineField({name: 'asideImage', title: 'Image below text', type: 'figure'}),
    defineField({name: 'asideImageLink', title: 'Image link', type: 'url'}),
    defineField({name: 'form', type: 'reference', to: [{type: 'form'}], validation: (r) => r.required()}),
    backgroundField,
    ...common,
  ],
  preview: {
    select: {title: 'heading.en', form: 'form.title'},
    prepare: ({title, form}) => ({title: plain(title) || 'Form', subtitle: `Form: ${form ?? '—'}`}),
  },
})

export const logoCloudSection = defineType({
  name: 'logoCloudSection',
  title: 'Logo cloud',
  type: 'object',
  fields: [
    headingField(),
    defineField({name: 'logos', type: 'array', of: [defineArrayMember({type: 'reference', to: [{type: 'partnerLogo'}]})]}),
    defineField({name: 'marquee', title: 'Scroll logos continuously', type: 'boolean', initialValue: false}),
    backgroundField,
    ...common,
  ],
  preview: preview('Logos'),
})

export const statsSection = defineType({
  name: 'statsSection',
  title: 'Impact numbers',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({name: 'stats', type: 'array', of: [defineArrayMember({type: 'stat'})], validation: (r) => r.max(4)}),
    defineField({name: 'footnote', type: 'localeRichText'}),
    backgroundField,
    ...common,
  ],
  preview: preview('Impact numbers'),
})

export const videoSection = defineType({
  name: 'videoSection',
  title: 'Videos',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({
      name: 'videos',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'video',
          fields: [
            defineField({name: 'url', type: 'url', title: 'Vimeo or YouTube URL'}),
            defineField({name: 'title', type: 'localeString'}),
          ],
          preview: {select: {title: 'title.en', subtitle: 'url'}},
        }),
      ],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Videos'),
})

export const processSection = defineType({
  name: 'processSection',
  title: 'Process steps (tabs)',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({name: 'subheading', type: 'localeString'}),
    defineField({
      name: 'steps',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'step',
          fields: [
            defineField({name: 'title', type: 'localeString'}),
            defineField({name: 'body', type: 'localeRichText'}),
            defineField({name: 'image', type: 'figure'}),
            accentColorField('color', 'Confetti colour'),
          ],
          preview: {select: {title: 'title.en', media: 'image'}},
        }),
      ],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Process steps'),
})

export const featureCarouselSection = defineType({
  name: 'featureCarouselSection',
  title: 'Platform features carousel',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({
      name: 'items',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'platformFeature'}]})],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Platform features'),
})

export const pricingSection = defineType({
  name: 'pricingSection',
  title: 'Pricing table',
  type: 'object',
  fields: [
    headingField(),
    defineField({
      name: 'plans',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'plan',
          fields: [
            defineField({name: 'name', type: 'localeString'}),
            defineField({name: 'badge', title: 'Badge (e.g. Most popular)', type: 'localeString'}),
            defineField({name: 'priceLabel', title: 'Price label', type: 'localeString', description: 'e.g. Platform Fee'}),
            defineField({name: 'price', type: 'localeString', description: 'e.g. $500 or Custom'}),
            defineField({name: 'priceNote', type: 'localeString', description: 'e.g. Single Occasion / Annual Plan'}),
            defineField({name: 'button', type: 'link'}),
            defineField({name: 'highlighted', type: 'boolean', initialValue: false}),
          ],
          preview: {select: {title: 'name.en', subtitle: 'price.en'}},
        }),
      ],
    }),
    defineField({
      name: 'rows',
      title: 'Comparison rows',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'row',
          fields: [
            defineField({name: 'label', type: 'localeString'}),
            defineField({
              name: 'cells',
              title: 'Values (one per plan, in the same order)',
              type: 'array',
              of: [defineArrayMember({type: 'localeRichText'})],
            }),
          ],
          preview: {select: {title: 'label.en'}},
        }),
      ],
    }),
    ...common,
  ],
  preview: preview('Pricing table'),
})

export const contactCardsSection = defineType({
  name: 'contactCardsSection',
  title: 'Contact cards',
  type: 'object',
  fields: [
    headingField(),
    defineField({
      name: 'cards',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'card',
          fields: [
            defineField({name: 'icon', type: 'figure'}),
            defineField({name: 'title', type: 'localeString'}),
            defineField({name: 'body', type: 'localeString'}),
            defineField({name: 'detail', title: 'Contact detail (e.g. email)', type: 'localeString'}),
            defineField({name: 'detailHref', title: 'Contact detail link', type: 'string'}),
            defineField({name: 'button', type: 'link'}),
          ],
          preview: {select: {title: 'title.en', media: 'icon'}},
        }),
      ],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Contact cards'),
})

export const teamSection = defineType({
  name: 'teamSection',
  title: 'Team',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({
      name: 'members',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'member',
          fields: [
            defineField({name: 'name', type: 'string'}),
            defineField({name: 'role', type: 'localeString'}),
            defineField({name: 'photo', type: 'figure'}),
            defineField({name: 'bio', type: 'localeRichText'}),
            defineField({name: 'linkedin', type: 'url'}),
          ],
          preview: {select: {title: 'name', subtitle: 'role.en', media: 'photo'}},
        }),
      ],
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Team'),
})

export const richTextSection = defineType({
  name: 'richTextSection',
  title: 'Rich text',
  type: 'object',
  fields: [
    headingField(),
    accentColorField(),
    defineField({name: 'content', type: 'localeRichText'}),
    defineField({
      name: 'width',
      type: 'string',
      initialValue: 'narrow',
      options: {list: ['narrow', 'wide'], layout: 'radio', direction: 'horizontal'},
    }),
    backgroundField,
    ...common,
  ],
  preview: preview('Rich text'),
})

export const calculatorSection = defineType({
  name: 'calculatorSection',
  title: 'Gifting budget calculator',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Calculator title', type: 'localeString'}),
    defineField({name: 'planLabel', title: '"Plan type" label', type: 'localeString'}),
    defineField({
      name: 'plans',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'calcPlan',
          fields: [
            defineField({name: 'label', type: 'localeString'}),
            defineField({name: 'platformFee', type: 'number'}),
            defineField({name: 'activationFeePercent', title: 'Gift activation fee (%)', type: 'number', initialValue: 0}),
          ],
          preview: {select: {title: 'label.en', subtitle: 'platformFee'}},
        }),
      ],
    }),
    defineField({name: 'denominations', title: 'Gift amounts', type: 'array', of: [defineArrayMember({type: 'number'})]}),
    defineField({name: 'maxQuantity', type: 'number', initialValue: 5000}),
    defineField({name: 'currency', type: 'string', initialValue: 'USD'}),
    defineField({name: 'giftsSuffix', title: '"Gifts" word after amount', type: 'localeString'}),
    defineField({name: 'budgetLabel', type: 'localeString'}),
    defineField({name: 'budgetNote', title: 'Text under budget (e.g. plus applicable fees)', type: 'localeString'}),
    defineField({name: 'platformFeeLabel', type: 'localeString'}),
    defineField({name: 'activationFeeLabel', type: 'localeString'}),
    defineField({name: 'totalLabel', type: 'localeString'}),
    defineField({name: 'quoteButtonLabel', title: '"Get a live quote" label', type: 'localeString'}),
    defineField({name: 'quoteHeading', title: 'Quote form heading', type: 'localeString'}),
    defineField({name: 'quoteBody', title: 'Quote form text', type: 'localeRichText'}),
    defineField({name: 'quoteBullets', type: 'array', of: [defineArrayMember({type: 'bullet'})]}),
    defineField({name: 'form', title: 'Quote form', type: 'reference', to: [{type: 'form'}]}),
    ...common,
  ],
  preview: {prepare: () => ({title: 'Gifting budget calculator'})},
})

export const giftCatalogSection = defineType({
  name: 'giftCatalogSection',
  title: 'Gift catalogue (tabs)',
  type: 'object',
  fields: [
    headingField(),
    defineField({name: 'allLabel', title: '"All categories" tab label', type: 'localeString'}),
    defineField({name: 'allDescription', title: '"All" tab description', type: 'localeText'}),
    defineField({
      name: 'tabs',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'tab',
          fields: [
            defineField({name: 'label', type: 'localeString'}),
            defineField({
              name: 'collection',
              title: 'Gift collection value',
              type: 'string',
              description: 'Matches the "Gift collection" field on gift ideas, e.g. Charitable',
            }),
            defineField({name: 'description', type: 'localeText'}),
          ],
          preview: {select: {title: 'label.en', subtitle: 'collection'}},
        }),
      ],
    }),
    defineField({name: 'pageSize', type: 'number', initialValue: 12}),
    backgroundField,
    ...common,
  ],
  preview: preview('Gift catalogue'),
})

export const listingSection = defineType({
  name: 'listingSection',
  title: 'Collection listing',
  type: 'object',
  fields: [
    headingField(),
    defineField({
      name: 'kind',
      type: 'string',
      options: {
        list: [
          {title: 'News & media', value: 'news'},
          {title: 'Careers', value: 'careers'},
          {title: 'Corporate Gifting 101 articles', value: 'articles'},
          {title: 'Case studies', value: 'caseStudies'},
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'articleCollection',
      title: 'Only articles from',
      type: 'reference',
      to: [{type: 'articleCollection'}],
      hidden: ({parent}) => parent?.kind !== 'articles',
    }),
    defineField({name: 'pageSize', type: 'number', initialValue: 12}),
    defineField({name: 'emptyState', title: 'Text when there are no items', type: 'localeRichText'}),
    backgroundField,
    ...common,
  ],
  preview: {
    select: {kind: 'kind', title: 'heading.en'},
    prepare: ({kind, title}) => ({title: plain(title) || `Listing: ${kind}`, subtitle: 'Collection listing'}),
  },
})

export const sectionTypes = [
  heroSection,
  splitSection,
  sectionTitle,
  useCaseCardsSection,
  giftCategoryBoardSection,
  caseStudiesSection,
  faqSection,
  testimonialsSection,
  ctaSection,
  formSection,
  logoCloudSection,
  statsSection,
  videoSection,
  processSection,
  featureCarouselSection,
  pricingSection,
  contactCardsSection,
  teamSection,
  richTextSection,
  calculatorSection,
  giftCatalogSection,
  listingSection,
]

export const sectionsField = (name = 'sections', title = 'Page sections') =>
  defineField({
    name,
    title,
    type: 'array',
    of: sectionTypes.map((t) => defineArrayMember({type: t.name})),
    options: {
      insertMenu: {
        views: [{name: 'list'}],
        groups: [
          {name: 'intro', title: 'Intro', of: ['heroSection', 'sectionTitle']},
          {name: 'content', title: 'Content', of: ['splitSection', 'richTextSection', 'processSection', 'videoSection', 'teamSection', 'statsSection']},
          {name: 'collections', title: 'Collections', of: ['useCaseCardsSection', 'giftCategoryBoardSection', 'caseStudiesSection', 'testimonialsSection', 'faqSection', 'logoCloudSection', 'featureCarouselSection', 'giftCatalogSection', 'listingSection']},
          {name: 'conversion', title: 'Conversion', of: ['ctaSection', 'formSection', 'pricingSection', 'calculatorSection', 'contactCardsSection']},
        ],
      },
    },
  })

// Re-export so the background field is reused in documents.
export {accentColorField, backgroundField}
