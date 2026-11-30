import {client} from '@/sanity/lib/client'
import {isSanityConfigured} from '@/sanity/env'

/**
 * The set of public content paths (without locale prefix), used by the Proxy to answer
 * unknown URLs with a real HTTP 404 before the streamed page response starts.
 * Cached in memory for 60s; if Sanity can't be reached we fail open (never block real pages).
 */
const query = `*[defined(slug.current) && _type in ["page","useCase","giftCategory","giftIdea","caseStudy","newsPost","article","articleCollection","career"]
  && !(_type in ["giftCategory","giftIdea"] && hasPage == false)]{_type, "slug": slug.current}`

const prefix: Record<string, string> = {
  page: '',
  useCase: '/use-cases',
  giftCategory: '/gift-ideas',
  giftIdea: '/gift-idea',
  caseStudy: '/case-studies',
  newsPost: '/news',
  article: '/article',
  articleCollection: '/corporate-gifting-101',
  career: '/careers',
}

let cache: {at: number; paths: Set<string>} | null = null
const TTL = 60_000

export async function getKnownPaths(): Promise<Set<string> | null> {
  if (cache && Date.now() - cache.at < TTL) return cache.paths
  try {
    let docs: {_type: string; slug: string}[]
    if (isSanityConfigured) {
      docs = await client.fetch(query, {}, {next: {revalidate: 60}} as never)
    } else {
      const {localFetch} = await import('@/sanity/lib/local-dataset')
      docs = await localFetch(query, {})
    }
    const paths = new Set<string>(['/'])
    for (const d of docs ?? []) paths.add(d._type === 'page' && d.slug === 'home' ? '/' : `${prefix[d._type]}/${d.slug}`)
    cache = {at: Date.now(), paths}
    return paths
  } catch (err) {
    console.error('[known-paths] falling back to allow-all', err)
    return null
  }
}
