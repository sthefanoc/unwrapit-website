import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'
import {MenuIcon} from '@sanity/icons/Menu'
import {ControlsIcon} from '@sanity/icons/Controls'
import {sectionsField} from '../sections'

export const SINGLETONS = ['siteSettings', 'navigation', 'templateSettings'] as const

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'general', title: 'General', default: true},
    {name: 'company', title: 'Company'},
    {name: 'modal', title: 'Experience modal'},
    {name: 'integrations', title: 'Integrations'},
  ],
  fields: [
    defineField({name: 'siteName', type: 'string', group: 'general', initialValue: 'Unwrapit'}),
    defineField({name: 'siteUrl', title: 'Production URL', type: 'url', group: 'general', initialValue: 'https://www.unwrapit.com'}),
    defineField({name: 'titleTemplate', title: 'Title suffix', type: 'string', group: 'general', initialValue: ' | Unwrapit'}),
    defineField({name: 'defaultTitle', title: 'Default title', type: 'localeString', group: 'general'}),
    defineField({name: 'defaultDescription', title: 'Default meta description', type: 'localeText', group: 'general'}),
    defineField({name: 'defaultShareImage', type: 'figure', group: 'general'}),
    defineField({name: 'logo', type: 'figure', group: 'general'}),
    defineField({
      name: 'aiSummary',
      title: 'Summary for AI assistants (llms.txt)',
      type: 'localeText',
      group: 'general',
      description: 'A plain-language summary of what Unwrapit is and does, shown at the top of /llms.txt.',
    }),
    defineField({name: 'cookieNotice', title: 'Cookie notice text', type: 'localeString', group: 'general'}),
    defineField({name: 'cookieButton', title: 'Cookie notice button', type: 'localeString', group: 'general'}),
    defineField({name: 'skipToContent', title: '"Skip to content" text', type: 'localeString', group: 'general'}),
    defineField({name: 'notFoundTitle', title: '404 heading', type: 'localeString', group: 'general'}),
    defineField({name: 'notFoundBody', title: '404 text', type: 'localeText', group: 'general'}),
    defineField({name: 'notFoundButton', title: '404 button', type: 'link', group: 'general'}),

    defineField({name: 'legalName', type: 'string', group: 'company', initialValue: 'Unwrapit Inc.'}),
    defineField({name: 'email', type: 'string', group: 'company'}),
    defineField({name: 'phone', type: 'string', group: 'company'}),
    defineField({
      name: 'address',
      type: 'object',
      group: 'company',
      fields: ['street', 'city', 'region', 'postalCode', 'country'].map((n) => defineField({name: n, type: 'string'})),
    }),
    defineField({name: 'foundingYear', type: 'number', group: 'company'}),
    defineField({
      name: 'socialLinks',
      type: 'array',
      group: 'company',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'social',
          fields: [
            defineField({name: 'platform', type: 'string', options: {list: ['linkedin', 'instagram', 'x', 'facebook', 'youtube', 'trustpilot']}}),
            defineField({name: 'url', type: 'url'}),
          ],
          preview: {select: {title: 'platform', subtitle: 'url'}},
        }),
      ],
    }),

    defineField({name: 'experienceHeading', title: 'Heading', type: 'localeString', group: 'modal', description: 'Wrap words in *asterisks* to highlight them.'}),
    defineField({name: 'experienceBody', title: 'Text', type: 'localeRichText', group: 'modal'}),
    defineField({name: 'experienceBullets', title: 'Bullets', type: 'array', group: 'modal', of: [defineArrayMember({type: 'bullet'})]}),
    defineField({name: 'experienceForm', title: 'Form', type: 'reference', to: [{type: 'form'}], group: 'modal'}),
    defineField({name: 'closeLabel', title: '"Close" label (screen readers)', type: 'localeString', group: 'modal'}),

    defineField({name: 'demoUrl', title: 'Book-a-demo scheduler URL (Calendly)', type: 'url', group: 'integrations'}),
    defineField({name: 'gtmId', title: 'Google Tag Manager ID', type: 'string', group: 'integrations'}),
    defineField({name: 'plausibleDomain', type: 'string', group: 'integrations'}),
    defineField({name: 'crispWebsiteId', type: 'string', group: 'integrations'}),
    defineField({name: 'trustpilotBusinessUnitId', type: 'string', group: 'integrations'}),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})

const navLink = defineArrayMember({
  type: 'object',
  name: 'navItem',
  fields: [
    defineField({name: 'link', type: 'link'}),
    defineField({
      name: 'children',
      title: 'Dropdown links',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
    }),
    defineField({
      name: 'autoChildren',
      title: 'Automatically add',
      type: 'string',
      options: {list: [
        {title: 'Nothing', value: 'none'},
        {title: 'Use cases marked "Show in header menu"', value: 'useCases'},
        {title: 'Corporate Gifting 101 collections', value: 'articleCollections'},
      ]},
      initialValue: 'none',
    }),
  ],
  preview: {select: {title: 'link.label.en', children: 'children'}, prepare: ({title, children}) => ({title, subtitle: children?.length ? `${children.length} sub-links` : ''})},
})

export const navigation = defineType({
  name: 'navigation',
  title: 'Navigation',
  type: 'document',
  icon: MenuIcon,
  fields: [
    defineField({name: 'header', title: 'Header menu', type: 'array', of: [navLink]}),
    defineField({name: 'headerButtons', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'mobileHomeLabel', title: 'Mobile "Home" label', type: 'localeString'}),
    defineField({name: 'menuLabel', title: '"Menu" label (screen readers)', type: 'localeString'}),
    defineField({name: 'footerLinks', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'footerResourcesLabel', title: 'Footer resources heading', type: 'localeString'}),
    defineField({name: 'footerResources', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'footerTagline', type: 'localeText'}),
    defineField({
      name: 'footerBadges',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'badge',
          fields: [defineField({name: 'image', type: 'figure'}), defineField({name: 'url', type: 'url'})],
          preview: {select: {media: 'image', title: 'url'}},
        }),
      ],
    }),
    defineField({name: 'copyright', type: 'localeString', description: 'Use {year} for the current year.'}),
  ],
  preview: {prepare: () => ({title: 'Navigation'})},
})

const label = (name: string, title: string) => defineField({name, title, type: 'localeString', group: 'labels'})

export const templateSettings = defineType({
  name: 'templateSettings',
  title: 'Template settings',
  type: 'document',
  icon: ControlsIcon,
  description: 'Shared labels and the sections shown at the end of each collection page template.',
  groups: [
    {name: 'labels', title: 'Labels', default: true},
    {name: 'giftCategory', title: 'Gift category pages'},
    {name: 'giftIdea', title: 'Gift idea pages'},
    {name: 'caseStudy', title: 'Case study pages'},
    {name: 'news', title: 'News pages'},
    {name: 'article', title: 'Article pages'},
    {name: 'articleCollection', title: 'CG 101 collection pages'},
    {name: 'career', title: 'Career pages'},
  ],
  fields: [
    label('readMore', 'Read more'),
    label('learnMore', 'Learn more'),
    label('published', 'Published'),
    label('by', 'by'),
    label('previous', 'Previous'),
    label('next', 'Next'),
    label('home', 'Home (breadcrumbs)'),
    label('aboutAuthor', 'About the author'),
    label('atAGlance', 'At a glance'),
    label('downloadPdf', 'Download PDF'),
    label('moreCaseStudies', 'More case studies'),
    label('otherNews', 'Other news'),
    label('otherResources', 'Other resources'),
    label('newsLabel', 'Unwrapit News'),
    label('cg101Label', 'Corporate Gifting 101'),
    label('relatedCategories', 'Related categories'),
    label('giftIdeas', 'Gift ideas'),
    label('caseStudies', 'Case studies (breadcrumbs)'),
    label('viewWebsite', 'View website'),
    label('noGifts', 'No gifts in this category'),
    label('denominations', 'Available gift denominations'),
    label('currencies', 'Available currencies'),
    label('applyNow', 'Apply now'),
    label('externalArticle', 'Read on {source}'),
    label('experienceUnwrapit', 'Experience Unwrapit button'),
    label('bookDemo', 'Book a demo button'),
    label('languageSwitcher', 'Language switcher label'),
    label('allCategories', 'All categories'),
    {...sectionsField('giftCategorySections', 'Sections after every gift category'), group: 'giftCategory'},
    {...sectionsField('giftIdeaSections', 'Sections after every gift idea'), group: 'giftIdea'},
    {...sectionsField('caseStudySections', 'Sections after every case study'), group: 'caseStudy'},
    {...sectionsField('newsSections', 'Sections after every news post'), group: 'news'},
    {...sectionsField('articleSections', 'Sections after every article'), group: 'article'},
    {...sectionsField('articleCollectionSections', 'Sections after every CG 101 collection'), group: 'articleCollection'},
    {...sectionsField('careerSections', 'Sections after every career post'), group: 'career'},
  ],
  preview: {prepare: () => ({title: 'Template settings'})},
})

export const singletonTypes = [siteSettings, navigation, templateSettings]
