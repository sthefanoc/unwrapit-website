'use client'

import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {apiVersion, dataset, projectId, studioBasePath} from './src/sanity/env'
import {schemaTypes} from './src/sanity/schemaTypes'
import {SINGLETONS} from './src/sanity/schemaTypes/singletons'
import {structure} from './src/sanity/structure'

const singletons = new Set<string>(SINGLETONS)

export default defineConfig({
  name: 'unwrapit',
  title: 'Unwrapit',
  basePath: studioBasePath,
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Singletons can't be created from the "new document" menu.
    templates: (templates) => templates.filter(({schemaType}) => !singletons.has(schemaType)),
  },
  document: {
    actions: (actions, {schemaType}) =>
      singletons.has(schemaType)
        ? actions.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : actions,
  },
  plugins: [structureTool({structure}), visionTool({defaultApiVersion: apiVersion})],
})
