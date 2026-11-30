/**
 * Launch check: proves the new site answers every URL Google knows from Webflow.
 *
 *   pnpm check:launch http://localhost:3200              # before launch, against `pnpm build && pnpm start`
 *   pnpm check:launch https://www.unwrapit.com --production   # after the DNS switch
 *
 * Checks
 * - Every URL in Webflow's sitemap (additional-resources/sitemap.xml) and every redirect source
 *   (Webflow's 301 CSV + redirects.ts) returns 200, or ONE permanent redirect to a 200 page.
 * - Every URL in the new sitemap.xml returns 200 and its canonical points to itself.
 * - robots.txt lists the sitemap. With --production: it doesn't block everything, the home page has no
 *   `noindex` header, GTM is in the HTML, and http:// and the bare domain redirect to https://www.
 *
 * Exits with code 1 when anything fails, so it can gate a deploy.
 */
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {redirects} from '../redirects'

const here = dirname(fileURLToPath(import.meta.url))
const resources = join(here, '../../additional-resources')

const args = process.argv.slice(2)
const production = args.includes('--production')
const baseArg = args.find((a) => !a.startsWith('--'))
if (!baseArg) {
  console.error('Usage: pnpm check:launch <base-url> [--production]')
  process.exit(2)
}
const base = baseArg.replace(/\/$/, '')
const PRODUCTION_HOST = 'www.unwrapit.com'

type Level = 'fail' | 'warn'
const problems: {level: Level; path: string; msg: string}[] = []
const report = (level: Level, path: string, msg: string) => problems.push({level, path, msg})
let passed = 0

const locs = (xml: string) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1])
const toPath = (url: string) => new URL(url, base).pathname.replace(/(.)\/$/, '$1')

async function get(url: string) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(url, {redirect: 'manual', headers: {'user-agent': 'unwrapit-launch-check'}, signal: AbortSignal.timeout(30_000)})
    } catch (err) {
      if (attempt >= 2) throw err
    }
  }
}

function canonicalPath(html: string) {
  const tag = html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0]
  const href = tag?.match(/href="([^"]+)"/)?.[1]
  return href ? toPath(href) : null
}

/** 200 → check canonical. Permanent redirect → the target must answer 200 directly (one hop). */
async function checkPath(path: string, {canonical}: {canonical: boolean}) {
  const res = await get(base + path)
  if (res.status === 200) {
    const html = await res.text()
    if (canonical) {
      const c = canonicalPath(html)
      if (!c) report('warn', path, 'no canonical tag')
      else if (c !== path) report('warn', path, `canonical points to ${c}`)
    }
    passed++
    return
  }
  if ([301, 308, 302, 307].includes(res.status)) {
    const location = res.headers.get('location') ?? ''
    const target = new URL(location, base + path)
    const temporary = res.status === 302 || res.status === 307
    if (target.origin !== new URL(base).origin) {
      // Press mentions with no body text on Webflow redirect to the outside article (expected).
      if (path.startsWith('/news/')) passed++
      else report('warn', path, `${res.status} to external ${target.href}`)
      return
    }
    const hop = await get(target.href)
    if (hop.status !== 200) report('fail', path, `${res.status} → ${target.pathname} which answers ${hop.status} (chain or broken target)`)
    else if (temporary) report('warn', path, `${res.status} is a temporary redirect to ${target.pathname}; use 301/308`)
    else passed++
    return
  }
  report('fail', path, `HTTP ${res.status}`)
}

async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let i = 0
  await Promise.all(
    Array.from({length: size}, async () => {
      while (i < items.length) {
        const item = items[i++]
        try {
          await fn(item)
        } catch (err) {
          report('fail', String(item), `request error: ${(err as Error).message}`)
        }
      }
    }),
  )
}

async function main() {
  console.log(`Checking ${base}${production ? ' (production)' : ''}\n`)

  // 1. Old Webflow URLs and every redirect source.
  const webflowPaths = locs(readFileSync(join(resources, 'sitemap.xml'), 'utf8')).map(toPath)
  const csvSources = readFileSync(join(resources, '301-redirects.csv'), 'utf8').split('\n').slice(1).map((l) => l.split(',')[0]?.trim()).filter(Boolean)
  const redirectSources = redirects().map((r) => r.source).filter((s) => !s.includes(':'))
  const oldPaths = [...new Set([...webflowPaths, ...csvSources, ...redirectSources])]

  // 2. The new sitemap.
  const sitemapRes = await get(`${base}/sitemap.xml`)
  if (sitemapRes.status !== 200) report('fail', '/sitemap.xml', `HTTP ${sitemapRes.status}`)
  const sitemapXml = sitemapRes.status === 200 ? await sitemapRes.text() : ''
  const sitemapPaths = [...new Set(locs(sitemapXml).map(toPath))]
  const sitemapHosts = new Set(locs(sitemapXml).map((u) => new URL(u).host))
  if (production && [...sitemapHosts].some((h) => h !== PRODUCTION_HOST)) report('fail', '/sitemap.xml', `URLs use host ${[...sitemapHosts].join(', ')}; expected ${PRODUCTION_HOST}`)

  const inSitemap = new Set(sitemapPaths)
  const all = [...new Set([...oldPaths, ...sitemapPaths])]
  console.log(`${webflowPaths.length} Webflow sitemap URLs, ${redirectSources.length} redirect sources, ${sitemapPaths.length} new sitemap URLs (${all.length} unique)`)
  await pool(all, 8, (path) => checkPath(path, {canonical: inSitemap.has(path)}))

  // 3. robots.txt, indexing headers, analytics.
  const robots = await get(`${base}/robots.txt`)
  const robotsTxt = robots.status === 200 ? await robots.text() : ''
  if (robots.status !== 200) report('fail', '/robots.txt', `HTTP ${robots.status}`)
  else if (!/^sitemap:/im.test(robotsTxt)) report('fail', '/robots.txt', 'no Sitemap line')
  const blocksAll = /^disallow:\s*\/\s*$/im.test(robotsTxt)
  const home = await get(`${base}/`)
  const homeHtml = await home.text()
  const noindex = /noindex/i.test(home.headers.get('x-robots-tag') ?? '') || /<meta[^>]*name="robots"[^>]*noindex/i.test(homeHtml)

  if (production) {
    if (blocksAll) report('fail', '/robots.txt', 'blocks the whole site (Disallow: /). Is VERCEL_ENV production?')
    if (noindex) report('fail', '/', 'home page is noindex')
    if (!/GTM-[A-Z0-9]+/.test(homeHtml)) report('fail', '/', 'GTM container not found in the HTML')

    // 4. Host and protocol canonicalisation.
    for (const from of ['http://unwrapit.com/', 'https://unwrapit.com/', 'http://www.unwrapit.com/']) {
      try {
        const res = await get(from)
        const to = res.headers.get('location') ?? ''
        if (![301, 308].includes(res.status) || !to.startsWith(`https://${PRODUCTION_HOST}`)) report('fail', from, `answers ${res.status}${to ? ` → ${to}` : ''}; expected 301/308 to https://${PRODUCTION_HOST}/`)
        else passed++
      } catch (err) {
        report('fail', from, `request error: ${(err as Error).message}`)
      }
    }
  } else {
    console.log(`(pre-launch: robots ${blocksAll ? 'blocks' : 'allows'} crawling, home ${noindex ? 'is' : 'is not'} noindex; both must allow indexing in production)`)
  }

  // 5. Unknown URLs must 404, trailing slashes must collapse.
  const missing = await get(`${base}/this-page-should-not-exist-${Date.now()}`)
  if (missing.status !== 404) report('fail', '/<random>', `unknown URL answers ${missing.status}, expected 404`)
  else passed++
  const slash = await get(`${base}/about-us/`)
  if (![301, 308].includes(slash.status)) report('warn', '/about-us/', `trailing slash answers ${slash.status}, expected a redirect`)
  else passed++

  // Report.
  const fails = problems.filter((p) => p.level === 'fail')
  const warns = problems.filter((p) => p.level === 'warn')
  console.log(`\n✔ ${passed} passed   ✖ ${fails.length} failed   ⚠ ${warns.length} warnings\n`)
  for (const p of [...fails, ...warns].sort((a, b) => a.path.localeCompare(b.path))) console.log(`${p.level === 'fail' ? '✖' : '⚠'} ${p.path}  ${p.msg}`)
  process.exit(fails.length ? 1 : 0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
