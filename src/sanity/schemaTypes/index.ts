import type {SchemaTypeDefinition} from 'sanity'
import {localeRichText, localeString, localeText} from './objects/locale'
import {bullet, figure, link, richText, seo, stat} from './objects/shared'
import {sectionTypes} from './sections'
import {documentTypes} from './documents'
import {singletonTypes} from './singletons'

export const schemaTypes: SchemaTypeDefinition[] = [
  localeString,
  localeText,
  localeRichText,
  richText,
  figure,
  link,
  seo,
  stat,
  bullet,
  ...sectionTypes,
  ...documentTypes,
  ...singletonTypes,
]
