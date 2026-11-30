import {defineField, defineType} from 'sanity'

/**
 * Field-level localization. Every editable text has an English value and an optional
 * French (Canada) value. The site falls back to English when French is empty, and a
 * French page is only indexed by search engines once its main fields are translated.
 */
const languages = [
  {id: 'en', title: 'English'},
  {id: 'fr', title: 'Français (Canada)'},
]

const fieldsets = [{name: 'translations', title: 'Translations', options: {collapsible: true, collapsed: false}}]

export const localeString = defineType({
  name: 'localeString',
  title: 'Localized string',
  type: 'object',
  fieldsets,
  fields: languages.map((lang) =>
    defineField({
      name: lang.id,
      title: lang.title,
      type: 'string',
      fieldset: lang.id === 'en' ? undefined : 'translations',
    }),
  ),
  preview: {select: {title: 'en', subtitle: 'fr'}},
})

export const localeText = defineType({
  name: 'localeText',
  title: 'Localized text',
  type: 'object',
  fieldsets,
  fields: languages.map((lang) =>
    defineField({
      name: lang.id,
      title: lang.title,
      type: 'text',
      rows: 3,
      fieldset: lang.id === 'en' ? undefined : 'translations',
    }),
  ),
  preview: {select: {title: 'en', subtitle: 'fr'}},
})

export const localeRichText = defineType({
  name: 'localeRichText',
  title: 'Localized rich text',
  type: 'object',
  fieldsets,
  fields: languages.map((lang) =>
    defineField({
      name: lang.id,
      title: lang.title,
      type: 'richText',
      fieldset: lang.id === 'en' ? undefined : 'translations',
    }),
  ),
})

/** Helper for "headline" style strings that support *highlighted* words. */
export const HIGHLIGHT_HELP = 'Wrap words in *asterisks* to show them in the highlight colour, e.g. "Hassle-free gifting that *builds relationships*".'

export const requiredEnglish = (rule: any) =>
  rule.custom((value: {en?: unknown} | undefined) => (value?.en ? true : 'English text is required'))
