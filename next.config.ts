import type {NextConfig} from 'next'
import {redirects} from './redirects'
import {isIndexable} from './src/lib/indexing'

const securityHeaders = [
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
  {key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload'},
]

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Pages read `params` at the top level on purpose (complete HTML on first render, better
    // for SEO). Only validate instant navigation for segments that opt in with `instant`.
    instantInsights: {validationLevel: 'manual-warning'},
  },
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  images: {
    remotePatterns: [{protocol: 'https', hostname: 'cdn.sanity.io'}],
  },
  async redirects() {
    return redirects()
  },
  async headers() {
    return [
      {source: '/((?!studio).*)', headers: securityHeaders},
      // Non-production deployments must never appear in search results (robots.txt alone only blocks crawling).
      ...(isIndexable() ? [] : [{source: '/:path*', headers: [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}]}]),
      // Static artwork in /public isn't content-hashed, so cache for a week and revalidate in the background.
      {source: '/images/:path*', headers: [{key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400'}]},
      {source: '/llms(.*).txt', headers: [{key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400'}]},
    ]
  },
}

export default nextConfig
