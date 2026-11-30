import {type NextRequest, NextResponse} from 'next/server'
import {getKnownPaths} from '@/lib/known-paths'

/**
 * Locale routing + real 404s.
 * - English keeps the existing Webflow URLs (no prefix): `/pricing` is rewritten to `/en/pricing`.
 * - French (Canada) lives under `/fr-ca/...`.
 * - `/en/...` is redirected to the unprefixed URL so there is a single canonical English URL.
 * - Unknown content paths are answered here with HTTP 404. Pages stream their HTML (the
 *   status is sent with the static shell), so the Proxy is the only place a reliable 404
 *   status can be set. The body is the prerendered /page-not-found page.
 */
const NOT_FOUND_PATH = '/page-not-found'
const notFoundHtml = new Map<string, {at: number; html: string}>()

async function notFoundResponse(request: NextRequest, french: boolean) {
  const key = french ? 'fr-ca' : 'en'
  const cached = notFoundHtml.get(key)
  let html = cached && Date.now() - cached.at < 10 * 60_000 ? cached.html : null
  if (!html) {
    try {
      const res = await fetch(new URL(`/${key}${NOT_FOUND_PATH}`, request.nextUrl.origin), {headers: {'x-internal-404': '1'}})
      html = await res.text()
      notFoundHtml.set(key, {at: Date.now(), html})
    } catch {
      html = '<!doctype html><title>Page not found</title><h1>Page not found</h1><a href="/">Unwrapit home</a>'
    }
  }
  return new NextResponse(html, {
    status: 404,
    headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=60', 'x-robots-tag': 'noindex'},
  })
}

export async function proxy(request: NextRequest) {
  const {pathname} = request.nextUrl

  if (pathname === '/en' || pathname.startsWith('/en/')) {
    // Internal fetch of the 404 template.
    if (request.headers.get('x-internal-404') && pathname.endsWith(NOT_FOUND_PATH)) return NextResponse.next()
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }

  const isFrench = pathname === '/fr-ca' || pathname.startsWith('/fr-ca/')
  const contentPath = (isFrench ? pathname.slice('/fr-ca'.length) : pathname).replace(/\/$/, '') || '/'

  if (contentPath === NOT_FOUND_PATH && !request.headers.get('x-internal-404')) return notFoundResponse(request, isFrench)

  if (contentPath !== NOT_FOUND_PATH) {
    const known = await getKnownPaths()
    if (known !== null && !known.has(contentPath)) return notFoundResponse(request, isFrench)
  }

  if (isFrench) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = `/en${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    // Everything except Next internals, API routes, the Studio and files with an extension.
    '/((?!_next/|api/|studio|favicon.ico|sitemap.xml|robots.txt|llms.txt|llms-full.txt|.*\\.[a-zA-Z0-9]+$).*)',
  ],
}
