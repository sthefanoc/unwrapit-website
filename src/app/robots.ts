import type {MetadataRoute} from 'next'
import {siteUrl} from '@/lib/site'
import {isIndexable} from '@/lib/indexing'

// Never crawled: the embedded Sanity Studio and server endpoints. `/studio$` + `/studio/` (not a bare
// `/studio` prefix) so a future page such as `/studios-and-agencies` stays crawlable.
// `/_next/` is deliberately NOT blocked: Google must fetch JS/CSS to render pages.
const disallow = ['/studio$', '/studio/', '/api/']

// AI assistants and answer engines are welcome: the site is designed to be cited.
const aiCrawlers = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended']

export default function robots(): MetadataRoute.Robots {
  // Non-production deployments: block crawling. They also send `X-Robots-Tag: noindex` (next.config.ts),
  // which de-indexes any URL that leaked into search results.
  if (!isIndexable()) return {rules: [{userAgent: '*', disallow: '/'}]}
  return {
    rules: [
      {userAgent: '*', allow: '/', disallow},
      // A crawler obeys only its most specific group, so named groups must repeat the disallow rules.
      {userAgent: aiCrawlers, allow: '/', disallow},
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
