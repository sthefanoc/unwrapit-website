import {defineArrayMember, defineField, defineType} from 'sanity'
import {BookIcon} from '@sanity/icons/Book'
import {CaseIcon} from '@sanity/icons/Case'
import {CommentIcon} from '@sanity/icons/Comment'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {ImageIcon} from '@sanity/icons/Image'
import {PackageIcon} from '@sanity/icons/Package'
import {RocketIcon} from '@sanity/icons/Rocket'
import {StarIcon} from '@sanity/icons/Star'
import {TagIcon} from '@sanity/icons/Tag'
import {TagsIcon} from '@sanity/icons/Tags'
import {UserIcon} from '@sanity/icons/User'
import {UsersIcon} from '@sanity/icons/Users'
import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {requiredEnglish} from '../objects/locale'
import {sectionsField} from '../sections'

const slugField = (source = 'title.en', description?: string) =>
  defineField({
    name: 'slug',
    type: 'slug',
    description,
    options: {
      source: (doc: any) => source.split('.').reduce((v: any, k) => v?.[k], doc),
      maxLength: 120,
    },
    validation: (r) => r.required(),
  })

const seoField = defineField({name: 'seo', title: 'SEO', type: 'seo', group: 'seo'})

const groups = [
  {name: 'content', title: 'Content', default: true},
  {name: 'sections', title: 'Sections'},
  {name: 'seo', title: 'SEO'},
  {name: 'settings', title: 'Settings'},
]

const ctaFields = [
  defineField({name: 'ctaHeading', title: 'CTA heading', type: 'localeString', group: 'sections', description: 'Wrap words in *asterisks* to highlight them.'}),
  defineField({name: 'ctaBody', title: 'CTA text', type: 'localeText', group: 'sections'}),
  defineField({
    name: 'ctaType',
    title: 'CTA buttons',
    type: 'string',
    group: 'sections',
    options: {list: [
      {title: 'Experience Unwrapit + Book demo', value: 'both'},
      {title: 'Only Book demo', value: 'demo'},
      {title: 'Only Experience Unwrapit', value: 'experience'},
    ]},
    initialValue: 'both',
  }),
]

const publishedAt = defineField({name: 'publishedAt', title: 'Published date', type: 'datetime', group: 'settings'})

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentsIcon,
  groups,
  fields: [
    defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      description: 'URL path without leading slash. Use "home" for the home page and "resources/faq" for nested pages.',
      validation: (r) => r.required(),
    }),
    defineField({name: 'breadcrumbParent', title: 'Breadcrumb parent', type: 'reference', to: [{type: 'page'}], group: 'settings'}),
    {...sectionsField(), group: 'sections'},
    seoField,
  ],
  preview: {select: {title: 'title.en', subtitle: 'slug.current'}},
})

export const useCase = defineType({
  name: 'useCase',
  title: 'Use case',
  type: 'document',
  icon: RocketIcon,
  groups,
  fields: [
    defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
    slugField(),
    defineField({name: 'menuLabel', title: 'Menu label', type: 'localeString', group: 'content'}),
    defineField({name: 'cardIcon', title: 'Card icon', type: 'figure', group: 'content'}),
    defineField({name: 'cardText', title: 'Card text', type: 'localeText', group: 'content'}),
    {...sectionsField(), group: 'sections'},
    defineField({name: 'showInMenu', title: 'Show in header menu', type: 'boolean', initialValue: false, group: 'settings'}),
    defineField({name: 'menuOrder', type: 'number', group: 'settings'}),
    defineField({name: 'showOnHome', title: 'Show on home page cards', type: 'boolean', initialValue: false, group: 'settings'}),
    defineField({name: 'homeOrder', type: 'number', group: 'settings'}),
    defineField({name: 'faqCategory', title: 'FAQ tag', type: 'reference', to: [{type: 'pageCategory'}], group: 'settings'}),
    seoField,
  ],
  orderings: [{title: 'Menu order', name: 'menuOrder', by: [{field: 'menuOrder', direction: 'asc'}]}],
  preview: {select: {title: 'title.en', subtitle: 'slug.current', media: 'cardIcon'}},
})

export const giftCategory = defineType({
  name: 'giftCategory',
  title: 'Gift category',
  type: 'document',
  icon: TagsIcon,
  groups,
  fields: [
    defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
    slugField(),
    defineField({name: 'heading', title: 'Hero heading', type: 'localeString', group: 'content', description: 'Defaults to the title. Wrap words in *asterisks* to highlight them.'}),
    defineField({name: 'image', title: 'Card image', type: 'figure', group: 'content'}),
    defineField({name: 'heroImage', title: 'Hero image', type: 'figure', group: 'content'}),
    defineField({name: 'icon', type: 'figure', group: 'content'}),
    defineField({name: 'summary', title: 'Short description', type: 'localeRichText', group: 'content'}),
    defineField({name: 'giftsHeading', title: 'Gift list heading', type: 'localeString', group: 'content'}),
    defineField({name: 'description', title: 'Long description', type: 'localeRichText', group: 'content'}),
    defineField({
      name: 'related',
      title: 'Related categories',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'giftCategory'}]})],
    }),
    ...ctaFields,
    {...sectionsField('sections', 'Extra sections (after the gift list)'), group: 'sections'},
    defineField({name: 'showOnHome', title: 'Show on home page board', type: 'boolean', initialValue: false, group: 'settings'}),
    defineField({name: 'homeOrder', type: 'number', group: 'settings'}),
    defineField({name: 'hasPage', title: 'Has its own page', type: 'boolean', initialValue: true, group: 'settings'}),
    seoField,
  ],
  preview: {select: {title: 'title.en', subtitle: 'slug.current', media: 'icon'}},
})

export const giftIdea = defineType({
  name: 'giftIdea',
  title: 'Gift idea',
  type: 'document',
  icon: PackageIcon,
  groups,
  fields: [
    defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
    slugField(),
    defineField({name: 'vendorName', type: 'string', group: 'content'}),
    defineField({name: 'vendorLogo', type: 'figure', group: 'content'}),
    defineField({name: 'vendorLogoPadding', title: 'Add padding around logo', type: 'boolean', initialValue: false, group: 'content'}),
    defineField({name: 'website', type: 'url', group: 'content'}),
    defineField({name: 'showWebsite', type: 'boolean', initialValue: true, group: 'content'}),
    defineField({name: 'image', title: 'Card image', type: 'figure', group: 'content'}),
    defineField({name: 'heroImage', title: 'Header image', type: 'figure', group: 'content'}),
    defineField({name: 'summary', title: 'Card description', type: 'localeRichText', group: 'content'}),
    defineField({name: 'description', title: 'Full description', type: 'localeRichText', group: 'content'}),
    defineField({name: 'inspiration', title: 'Gifting inspiration', type: 'localeRichText', group: 'content'}),
    defineField({name: 'denominations', title: 'Available gift denominations', type: 'localeString', group: 'content'}),
    defineField({name: 'currencies', title: 'Available currencies', type: 'localeString', group: 'content'}),
    defineField({
      name: 'collection',
      title: 'Gift collection',
      type: 'string',
      group: 'settings',
      options: {list: ['Charitable', 'Digital', 'Food & Beverage', 'Experiences', 'Lifestyle', 'B Corp']},
    }),
    defineField({
      name: 'categories',
      title: 'Gift categories',
      type: 'array',
      group: 'settings',
      of: [defineArrayMember({type: 'reference', to: [{type: 'giftCategory'}]})],
    }),
    defineField({
      name: 'related',
      title: 'Related categories',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'giftCategory'}]})],
    }),
    ...ctaFields,
    defineField({name: 'hasPage', title: 'Has its own page', type: 'boolean', initialValue: true, group: 'settings'}),
    defineField({name: 'showLearnMore', title: 'Show "Learn more" button', type: 'boolean', initialValue: true, group: 'settings'}),
    seoField,
  ],
  preview: {select: {title: 'title.en', subtitle: 'collection', media: 'vendorLogo'}},
})

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case study',
  type: 'document',
  icon: CaseIcon,
  groups,
  fields: [
    defineField({name: 'title', title: 'Name (client)', type: 'localeString', group: 'content', validation: requiredEnglish}),
    slugField(),
    defineField({name: 'clientName', type: 'string', group: 'content'}),
    defineField({name: 'clientLogo', type: 'figure', group: 'content'}),
    defineField({name: 'headline', title: 'Card headline', type: 'localeString', group: 'content'}),
    defineField({name: 'excerpt', title: 'Card description', type: 'localeRichText', group: 'content'}),
    defineField({name: 'image', title: 'Card image', type: 'figure', group: 'content'}),
    defineField({name: 'heroEyebrow', title: 'Hero top subtitle', type: 'localeString', group: 'content'}),
    defineField({name: 'heroTitle', title: 'Hero title (H1)', type: 'localeString', group: 'content'}),
    defineField({name: 'heroText', title: 'Hero short description', type: 'localeText', group: 'content'}),
    defineField({name: 'heroLogo', type: 'figure', group: 'content'}),
    defineField({name: 'heroImage', type: 'figure', group: 'content'}),
    defineField({name: 'stats', type: 'array', of: [defineArrayMember({type: 'stat'})], group: 'content', validation: (r) => r.max(3)}),
    defineField({name: 'body', title: 'Story', type: 'localeRichText', group: 'content'}),
    defineField({name: 'atAGlance', title: 'At a glance', type: 'localeRichText', group: 'content'}),
    defineField({name: 'testimonial', type: 'reference', to: [{type: 'testimonial'}], group: 'content'}),
    defineField({name: 'pdfUrl', title: 'Downloadable PDF URL', type: 'url', group: 'content'}),
    defineField({
      name: 'linkTo',
      title: 'Card links to',
      type: 'string',
      initialValue: 'page',
      options: {list: [{title: 'Case study page', value: 'page'}, {title: 'PDF', value: 'pdf'}]},
      group: 'settings',
    }),
    defineField({name: 'author', type: 'reference', to: [{type: 'author'}], group: 'settings'}),
    publishedAt,
    defineField({
      name: 'related',
      title: 'Other case studies',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'caseStudy'}]})],
    }),
    ...ctaFields,
    seoField,
  ],
  orderings: [{title: 'Published', name: 'publishedDesc', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title.en', subtitle: 'headline.en', media: 'clientLogo'}},
})

const postFields = [
  defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
  slugField(),
  defineField({name: 'excerpt', type: 'localeText', group: 'content'}),
  defineField({name: 'image', title: 'Thumbnail', type: 'figure', group: 'content'}),
  defineField({name: 'body', type: 'localeRichText', group: 'content'}),
  defineField({name: 'author', type: 'reference', to: [{type: 'author'}], group: 'settings'}),
  publishedAt,
]

export const newsPost = defineType({
  name: 'newsPost',
  title: 'News',
  type: 'document',
  icon: DocumentTextIcon,
  groups,
  fields: [
    ...postFields,
    defineField({name: 'externalUrl', title: 'Link to press (if external)', type: 'url', group: 'content'}),
    defineField({name: 'mediaSource', title: 'Media source (if external)', type: 'string', group: 'content'}),
    defineField({
      name: 'related',
      title: 'Related news',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'newsPost'}]})],
    }),
    ...ctaFields,
    seoField,
  ],
  orderings: [{title: 'Published', name: 'publishedDesc', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title.en', subtitle: 'publishedAt', media: 'image'}},
})

export const article = defineType({
  name: 'article',
  title: 'Corporate Gifting 101 article',
  type: 'document',
  icon: BookIcon,
  groups,
  fields: [
    ...postFields,
    defineField({name: 'subtitle', type: 'localeString', group: 'content'}),
    defineField({name: 'collection', title: 'Collection', type: 'reference', to: [{type: 'articleCollection'}], group: 'settings'}),
    defineField({
      name: 'related',
      title: 'Related articles',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'article'}]})],
    }),
    ...ctaFields,
    seoField,
  ],
  orderings: [{title: 'Published', name: 'publishedDesc', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title.en', subtitle: 'collection.title.en', media: 'image'}},
})

export const articleCollection = defineType({
  name: 'articleCollection',
  title: 'Corporate Gifting 101 collection',
  type: 'document',
  icon: BulbOutlineIcon,
  groups,
  fields: [
    defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
    slugField(),
    defineField({name: 'description', type: 'localeRichText', group: 'content'}),
    defineField({name: 'heroImage', type: 'figure', group: 'content'}),
    defineField({name: 'conversionHeading', type: 'localeString', group: 'content'}),
    defineField({name: 'conversionBody', type: 'localeRichText', group: 'content'}),
    defineField({name: 'conversionButton', type: 'link', group: 'content'}),
    defineField({name: 'order', type: 'number', group: 'settings'}),
    {...sectionsField('sections', 'Extra sections'), group: 'sections'},
    seoField,
  ],
  preview: {select: {title: 'title.en', subtitle: 'slug.current'}},
})

export const career = defineType({
  name: 'career',
  title: 'Career',
  type: 'document',
  icon: UsersIcon,
  groups,
  fields: [
    defineField({name: 'title', type: 'localeString', group: 'content', validation: requiredEnglish}),
    slugField(),
    defineField({name: 'summary', type: 'localeText', group: 'content'}),
    defineField({name: 'body', title: 'Description', type: 'localeRichText', group: 'content'}),
    defineField({name: 'applicationUrl', type: 'url', group: 'content'}),
    defineField({name: 'active', title: 'Accepting applications', type: 'boolean', initialValue: true, group: 'settings'}),
    defineField({name: 'location', type: 'string', group: 'settings', initialValue: 'Toronto, ON (Hybrid)'}),
    defineField({name: 'employmentType', type: 'string', group: 'settings', options: {list: ['FULL_TIME', 'PART_TIME', 'CONTRACTOR', 'INTERN']}, initialValue: 'FULL_TIME'}),
    publishedAt,
    seoField,
  ],
  preview: {select: {title: 'title.en', active: 'active'}, prepare: ({title, active}) => ({title, subtitle: active ? 'Open' : 'Closed'})},
})

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  icon: HelpCircleIcon,
  fields: [
    defineField({name: 'question', type: 'localeString', validation: requiredEnglish}),
    defineField({name: 'answer', type: 'localeRichText'}),
    defineField({name: 'order', type: 'number'}),
    defineField({
      name: 'pageCategories',
      title: 'Show on pages tagged',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'pageCategory'}]})],
    }),
    defineField({
      name: 'giftCategories',
      title: 'Show on gift categories',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'giftCategory'}]})],
    }),
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'question.en', order: 'order'}, prepare: ({title, order}) => ({title, subtitle: order != null ? `#${order}` : ''})},
})

export const pageCategory = defineType({
  name: 'pageCategory',
  title: 'Page tag',
  type: 'document',
  icon: TagIcon,
  description: 'Used to decide which FAQs appear on which pages.',
  fields: [defineField({name: 'title', type: 'string'}), defineField({name: 'slug', type: 'slug', options: {source: 'title'}})],
})

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'quote', type: 'localeText', validation: requiredEnglish}),
    defineField({name: 'jobTitle', type: 'localeString'}),
    defineField({name: 'organization', type: 'string'}),
    defineField({name: 'headshot', type: 'figure'}),
    defineField({name: 'slideOrder', title: 'Default slider position', type: 'number', description: 'Testimonials with a position appear in the default slider.'}),
  ],
  preview: {select: {title: 'name', subtitle: 'organization', media: 'headshot'}},
})

export const partnerLogo = defineType({
  name: 'partnerLogo',
  title: 'Partner logo',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'logo', type: 'figure'}),
    defineField({name: 'url', type: 'url'}),
  ],
  preview: {select: {title: 'name', media: 'logo'}},
})

export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'name'}}),
    defineField({name: 'photo', type: 'figure'}),
    defineField({name: 'role', type: 'localeString'}),
    defineField({name: 'bio', type: 'localeRichText'}),
    defineField({name: 'linkedin', type: 'url'}),
  ],
  preview: {select: {title: 'name', media: 'photo'}},
})

export const platformFeature = defineType({
  name: 'platformFeature',
  title: 'Platform feature',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({name: 'title', type: 'localeString', validation: requiredEnglish}),
    defineField({name: 'image', type: 'figure'}),
    defineField({name: 'body', type: 'localeRichText'}),
    defineField({name: 'order', type: 'number'}),
  ],
  preview: {select: {title: 'title.en', media: 'image'}},
})

export const form = defineType({
  name: 'form',
  title: 'Form',
  type: 'document',
  icon: EnvelopeIcon,
  groups: [
    {name: 'content', title: 'Fields & text', default: true},
    {name: 'delivery', title: 'Delivery'},
  ],
  fields: [
    defineField({name: 'title', title: 'Internal name', type: 'string', group: 'content', validation: (r) => r.required()}),
    defineField({
      name: 'formId',
      title: 'Form ID',
      type: 'slug',
      group: 'content',
      description: 'Used in analytics events and email subjects.',
      validation: (r) => r.required(),
    }),
    defineField({name: 'heading', title: 'Heading inside the form', type: 'localeString', group: 'content'}),
    defineField({
      name: 'fields',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'formField',
          fields: [
            defineField({name: 'name', title: 'Field key', type: 'string', validation: (r) => r.required().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/)}),
            defineField({name: 'label', type: 'localeString'}),
            defineField({name: 'placeholder', type: 'localeString'}),
            defineField({
              name: 'type',
              type: 'string',
              initialValue: 'text',
              options: {list: ['text', 'email', 'tel', 'textarea', 'select', 'checkbox', 'number']},
            }),
            defineField({name: 'options', title: 'Options (for select)', type: 'array', of: [defineArrayMember({type: 'localeString'})]}),
            defineField({name: 'required', type: 'boolean', initialValue: false}),
            defineField({
              name: 'width',
              type: 'string',
              initialValue: 'full',
              options: {list: ['full', 'half'], layout: 'radio', direction: 'horizontal'},
            }),
          ],
          preview: {
            select: {title: 'label.en', type: 'type', required: 'required'},
            prepare: ({title, type, required}) => ({title: `${title}${required ? ' *' : ''}`, subtitle: type}),
          },
        }),
      ],
    }),
    defineField({name: 'submitLabel', type: 'localeString', group: 'content'}),
    defineField({name: 'successMessage', type: 'localeRichText', group: 'content'}),
    defineField({name: 'successButton', title: 'Button shown after success', type: 'link', group: 'content'}),
    defineField({name: 'errorMessage', type: 'localeString', group: 'content'}),
    defineField({
      name: 'recipients',
      title: 'Send submissions to',
      type: 'array',
      group: 'delivery',
      of: [defineArrayMember({type: 'string', validation: (r) => r.email()})],
      validation: (r) => r.min(1),
    }),
    defineField({name: 'emailSubject', type: 'string', group: 'delivery'}),
    defineField({
      name: 'redirectTo',
      title: 'Redirect after success (optional)',
      type: 'string',
      group: 'delivery',
      description: 'Path or URL, e.g. /book-demo-confirmation',
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'formId.current'}},
})

export const documentTypes = [
  page,
  useCase,
  giftCategory,
  giftIdea,
  caseStudy,
  newsPost,
  article,
  articleCollection,
  career,
  faq,
  pageCategory,
  testimonial,
  partnerLogo,
  author,
  platformFeature,
  form,
]
