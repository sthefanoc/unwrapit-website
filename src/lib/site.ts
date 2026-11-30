import 'server-only'
import {sanityFetch} from '@/sanity/lib/fetch'
import {layoutQuery} from '@/sanity/queries'
import type {Labels} from './types'

export type LayoutData = {
  settings: any
  navigation: any
  useCases: any[]
  articleCollections: any[]
  labels: Labels
}

export async function getLayout(): Promise<LayoutData> {
  const data = await sanityFetch<LayoutData | null>(layoutQuery)
  return {
    settings: data?.settings ?? {},
    navigation: data?.navigation ?? {},
    useCases: data?.useCases ?? [],
    articleCollections: data?.articleCollections ?? [],
    labels: data?.labels ?? {},
  }
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.unwrapit.com').replace(/\/$/, '')
