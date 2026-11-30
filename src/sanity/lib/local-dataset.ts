import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'

/**
 * Offline preview mode.
 *
 * When no Sanity project is configured, queries run against `seed/production.ndjson`
 * (the output of `pnpm seed:build`) with groq-js. This makes the whole site browsable
 * before the content is imported, and keeps CI builds working without credentials.
 * Images point at their original Webflow CDN URLs (or the local export folder).
 */
type Doc = Record<string, any>

let datasetPromise: Promise<Doc[]> | null = null
let loadedMtime = 0

function loadDataset(): Promise<Doc[]> {
  const file = path.join(process.cwd(), 'seed', 'production.ndjson')
  const mtime = fs.existsSync(file) ? fs.statSync(file).mtimeMs : 0
  if (mtime !== loadedMtime) {
    loadedMtime = mtime
    datasetPromise = null
  }
  datasetPromise ??= (async () => {
    if (!fs.existsSync(file)) {
      console.warn('[sanity] No project configured and seed/production.ndjson is missing. Run `pnpm seed:build`.')
      return []
    }
    const assets = new Map<string, Doc>()
    const convert = (value: any): any => {
      if (Array.isArray(value)) return value.map(convert)
      if (value && typeof value === 'object') {
        if (typeof value._sanityAsset === 'string') {
          const {_sanityAsset, ...rest} = value
          const src = (_sanityAsset as string).replace(/^image@/, '')
          const id = `image-${createHash('md5').update(src).digest('hex')}`
          const url = src.startsWith('file://') ? `/api/dev-asset?file=${encodeURIComponent(src.slice(7))}` : src
          assets.set(id, {_id: id, _type: 'sanity.imageAsset', url, metadata: {}})
          return {...convert(rest), asset: {_type: 'reference', _ref: id}}
        }
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, convert(v)]))
      }
      return value
    }
    const docs = fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
      .filter((d) => !String(d._id).startsWith('drafts.'))
      .map((d) => ({_updatedAt: '2026-11-27T00:00:00Z', ...convert(d)}))
    return [...docs, ...assets.values()]
  })()
  return datasetPromise
}

export async function localFetch<T>(query: string, params: Record<string, unknown>): Promise<T> {
  const {parse, evaluate} = await import('groq-js')
  const dataset = await loadDataset()
  const tree = parse(query, {params})
  const result = await evaluate(tree, {dataset, params})
  return (await result.get()) as T
}
