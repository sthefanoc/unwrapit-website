import {revalidateTag} from 'next/cache'
import {type NextRequest, NextResponse} from 'next/server'
import {parseBody} from 'next-sanity/webhook'

/**
 * Sanity webhook target. Configure in sanity.io/manage → API → Webhooks:
 *   URL:     https://www.unwrapit.com/api/revalidate
 *   Trigger: create, update, delete   Filter: (leave empty)   Projection: {_type}
 *   Secret:  same value as SANITY_REVALIDATE_SECRET
 * Every published change marks all Sanity-backed pages stale; they refresh on the next visit.
 */
export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_REVALIDATE_SECRET
    if (!secret) return new NextResponse('SANITY_REVALIDATE_SECRET is not set', {status: 500})
    const {isValidSignature, body} = await parseBody<{_type?: string}>(req, secret, true)
    if (!isValidSignature) return new NextResponse('Invalid signature', {status: 401})
    revalidateTag('sanity', 'max')
    return NextResponse.json({revalidated: true, type: body?._type ?? null, now: Date.now()})
  } catch (err) {
    console.error(err)
    return new NextResponse((err as Error).message, {status: 500})
  }
}
