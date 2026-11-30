import {buildLlmsFullTxt} from '@/lib/llms'

export async function GET() {
  return new Response(await buildLlmsFullTxt(), {headers: {'content-type': 'text/plain; charset=utf-8'}})
}
