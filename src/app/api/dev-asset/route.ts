import fs from 'node:fs/promises'
import path from 'node:path'
import {type NextRequest, NextResponse} from 'next/server'
import {isSanityConfigured} from '@/sanity/env'

/**
 * Offline preview only: serves images from the Webflow export folder for seed content
 * that hasn't been imported into Sanity yet. Disabled once a Sanity project is configured.
 */
const EXPORT_DIR = path.resolve(process.cwd(), '..', 'unwrapit-597e55.webflow')
const types: Record<string, string> = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif'}

export async function GET(req: NextRequest) {
  if (isSanityConfigured) return new NextResponse('Not found', {status: 404})
  const file = req.nextUrl.searchParams.get('file') ?? ''
  const resolved = path.resolve(decodeURIComponent(file))
  if (!resolved.startsWith(EXPORT_DIR + path.sep)) return new NextResponse('Forbidden', {status: 403})
  const type = types[path.extname(resolved).toLowerCase()]
  if (!type) return new NextResponse('Unsupported', {status: 415})
  try {
    const data = await fs.readFile(resolved)
    return new NextResponse(data, {headers: {'content-type': type, 'cache-control': 'public, max-age=3600'}})
  } catch {
    return new NextResponse('Not found', {status: 404})
  }
}
