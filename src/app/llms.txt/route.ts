import {buildLlmsTxt} from '@/lib/llms'

export async function GET() {
  return new Response(await buildLlmsTxt(), {headers: {'content-type': 'text/plain; charset=utf-8'}})
}
