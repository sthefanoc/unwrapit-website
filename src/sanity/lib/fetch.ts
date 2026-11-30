import 'server-only'
import {cacheLife, cacheTag} from 'next/cache'
import type {QueryParams} from 'next-sanity'
import {client} from './client'
import {isSanityConfigured} from '../env'

/**
 * Cached Sanity fetch. Every result is tagged `sanity`, so a single webhook call
 * (`/api/revalidate`) refreshes the whole site within seconds of a publish, while
 * visitors keep getting static, CDN-cached pages in between.
 */
export async function sanityFetch<T>(query: string, params: QueryParams = {}): Promise<T> {
  'use cache'
  cacheTag('sanity')
  // Local imports and Studio edits should appear without a production webhook: revalidate in the
  // background after 1s. `expire` must stay >= 5 minutes — shorter-lived caches (e.g. the 'seconds'
  // profile) count as runtime data, which makes every route using them a blocking route.
  if (process.env.NODE_ENV === 'development') cacheLife({stale: 30, revalidate: 1, expire: 300})
  else cacheLife('max')
  if (!isSanityConfigured) {
    const {localFetch} = await import('./local-dataset')
    return localFetch<T>(query, params)
  }
  return client.fetch<T>(query, params)
}
