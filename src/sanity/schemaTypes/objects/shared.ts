import {defineArrayMember, defineField, defineType} from 'sanity'
import {HIGHLIGHT_HELP} from './locale'

/** Brand colours editors can pick for highlights, buttons and backgrounds. */
export const accentColors = [
  {title: 'Pink', value: 'pink'},
  {title: 'Dark pink', value: 'pinkdark'},
  {title: 'Purple', value: 'purple'},
  {title: 'Dark purple', value: 'darkpurple'},
  {title: 'Yellow', value: 'yellow'},
  {title: 'Blue', value: 'blue'},
  {title: 'Red', value: 'red'},
  {title: 'Teal', value: 'teal'},
  {title: 'Green', value: 'green'},
  {title: 'Indigo (dark)', value: 'indigo'},
  {title: 'White', value: 'white'},
]

export const accentColorField = (name = 'highlightColor', title = 'Highlight colour', initialValue = 'pink') =>
  defineField({
    name,
    title,
    type: 'string',
    initialValue,
    options: {list: accentColors, layout: 'dropdown'},
  })

export const backgroundField = defineField({
  name: 'background',
  title: 'Background',
  type: 'string',
  initialValue: 'mint',
  options: {
    list: [
      {title: 'Light mint (default)', value: 'mint'},
      {title: 'White', value: 'white'},
      {title: 'Soft green layover', value: 'layover'},
      {title: 'Indigo (dark)', value: 'indigo'},
      {title: 'Dark purple', value: 'darkpurple'},
    ],
  },
})

export const headingField = (name = 'heading', title = 'Heading') =>
  defineField({name, title, type: 'localeString', description: HIGHLIGHT_HELP})

export const anchorField = defineField({
  name: 'anchorId',
  title: 'Anchor ID',
  type: 'string',
  description: 'Optional. Lets buttons link to this section with #anchor-id.',
  validation: (rule) => rule.regex(/^[a-z0-9-]+$/, {name: 'kebab-case'}),
})

/** Image with localized alt text and hotspot. */
export const figure = defineType({
  name: 'figure',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'localeString',
      description: 'Describe the image for screen readers and search engines. Leave empty for decorative images.',
    }),
  ],
})

export const richText = defineType({
  name: 'richText',
  title: 'Rich text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Heading 2', value: 'h2'},
        {title: 'Heading 3', value: 'h3'},
        {title: 'Heading 4', value: 'h4'},
        {title: 'Heading 5', value: 'h5'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullet', value: 'bullet'},
        {title: 'Numbered', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Strong', value: 'strong'},
          {title: 'Emphasis', value: 'em'},
          {title: 'Underline', value: 'underline'},
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [
              defineField({
                name: 'href',
                type: 'string',
                title: 'URL or path',
                description: 'Full URL (https://…), site path (/pricing), mailto: or tel:',
              }),
              defineField({name: 'blank', type: 'boolean', title: 'Open in new tab', initialValue: false}),
            ],
          }),
          defineArrayMember({
            name: 'highlight',
            type: 'object',
            title: 'Highlight colour',
            fields: [accentColorField('color', 'Colour')],
          }),
        ],
      },
    }),
    defineArrayMember({type: 'figure'}),
    defineArrayMember({
      name: 'videoEmbed',
      type: 'object',
      title: 'Video',
      fields: [
        defineField({name: 'url', type: 'url', title: 'Vimeo or YouTube URL'}),
        defineField({name: 'title', type: 'string', title: 'Title (for accessibility)'}),
      ],
      preview: {select: {title: 'title', subtitle: 'url'}},
    }),
  ],
})

/** Buttons and links. `action` buttons open the demo scheduler, the Experience form or chat. */
export const link = defineType({
  name: 'link',
  title: 'Button / link',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Label', type: 'localeString'}),
    defineField({
      name: 'kind',
      title: 'What does it do?',
      type: 'string',
      initialValue: 'href',
      options: {
        list: [
          {title: 'Go to a URL or path', value: 'href'},
          {title: 'Go to a page on this site', value: 'internal'},
          {title: 'Open "Book a demo" scheduler', value: 'demo'},
          {title: 'Open "Experience Unwrapit" form', value: 'experience'},
          {title: 'Open live chat', value: 'chat'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'href',
      title: 'URL or path',
      type: 'string',
      description: 'e.g. /pricing, #section-id, https://…, mailto:…, tel:…',
      hidden: ({parent}) => parent?.kind !== 'href',
    }),
    defineField({
      name: 'internal',
      title: 'Page',
      type: 'reference',
      to: [
        {type: 'page'},
        {type: 'useCase'},
        {type: 'giftCategory'},
        {type: 'giftIdea'},
        {type: 'caseStudy'},
        {type: 'newsPost'},
        {type: 'article'},
        {type: 'articleCollection'},
        {type: 'career'},
      ],
      hidden: ({parent}) => parent?.kind !== 'internal',
    }),
    defineField({
      name: 'style',
      title: 'Style',
      type: 'string',
      initialValue: 'primary',
      options: {
        list: [
          {title: 'Primary (filled)', value: 'primary'},
          {title: 'Secondary (outline)', value: 'secondary'},
          {title: 'Text link', value: 'text'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    accentColorField('color', 'Colour', 'pink'),
    defineField({name: 'newTab', title: 'Open in new tab', type: 'boolean', initialValue: false}),
    defineField({
      name: 'trackingEvent',
      title: 'Analytics event name',
      type: 'string',
      description: 'Optional. Sent to Google Tag Manager / Plausible on click.',
    }),
  ],
  preview: {
    select: {title: 'label.en', kind: 'kind', href: 'href', page: 'internal.title.en'},
    prepare: ({title, kind, href, page}) => ({
      title: title || '(no label)',
      subtitle: kind === 'href' ? href : kind === 'internal' ? `→ ${page ?? 'page'}` : `Action: ${kind}`,
    }),
  },
})

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'title',
      title: 'Title tag',
      type: 'localeString',
      description: 'Ideally 50–60 characters. Falls back to the page title.',
    }),
    defineField({
      name: 'description',
      title: 'Meta description',
      type: 'localeText',
      description: 'Ideally 120–160 characters. Shown in search results and link previews.',
    }),
    defineField({name: 'image', title: 'Social share image', type: 'figure', description: '1200×630 recommended.'}),
    defineField({name: 'noIndex', title: 'Hide from search engines', type: 'boolean', initialValue: false}),
  ],
})

export const stat = defineType({
  name: 'stat',
  title: 'Statistic',
  type: 'object',
  fields: [
    defineField({name: 'value', title: 'Number', type: 'localeString', description: 'e.g. 73,420+ or 1 in 3'}),
    defineField({name: 'label', title: 'Label', type: 'localeString'}),
  ],
  preview: {select: {title: 'value.en', subtitle: 'label.en'}},
})

export const bullet = defineType({
  name: 'bullet',
  title: 'Bullet point',
  type: 'object',
  fields: [
    defineField({name: 'text', title: 'Text', type: 'localeRichText'}),
    accentColorField('color', 'Confetti colour', 'pink'),
  ],
  preview: {
    select: {blocks: 'text.en'},
    prepare: ({blocks}) => ({
      title: (blocks?.[0]?.children ?? []).map((c: {text?: string}) => c.text).join('') || 'Bullet',
    }),
  },
})
