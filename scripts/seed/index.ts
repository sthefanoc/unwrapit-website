/**
 * Builds seed/production.ndjson from the Webflow export and CMS CSVs.
 *
 *   pnpm seed:build              # generate the NDJSON file (no network)
 *   pnpm seed:import             # build + import into the Sanity dataset (downloads ~600 images)
 *
 * Form submissions go to SEED_FORM_RECIPIENTS (comma separated) — editable later in the Studio.
 */
import fs from 'node:fs'
import path from 'node:path'
import {buildCollections} from './collections'
import {buildPages, buildSingletons} from './pages'
import type {Doc} from './lib'
import {applyMemory, loadMemory} from './i18n'

const recipients = (process.env.SEED_FORM_RECIPIENTS || 'sthefano.carvalho@unwrapit.com')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const {docs: collectionDocs, logosByPage, rows} = buildCollections()
const pageDocs = buildPages({rows, logosByPage, recipients})
const singletons = buildSingletons()

let docs = [...collectionDocs, ...pageDocs, ...singletons] as (Doc & {__draft?: boolean})[]

// De-duplicate by id (last write wins).
docs = [...new Map(docs.map((d) => [d._id, d])).values()]

// The "Our technical platform" carousel shows every platform feature.
const featureIds = docs.filter((d) => d._type === 'platformFeature').map((d) => d._id)
for (const d of docs) {
  for (const s of (d.sections as any[]) ?? []) {
    if (s._type === 'featureCarouselSection' && !s.items?.length) {
      s.items = featureIds.map((id) => ({_type: 'reference', _ref: id, _key: `f-${id}`.slice(0, 40)}))
    }
  }
}

const published = new Set(docs.filter((d) => !d.__draft).map((d) => d._id))
const existing = new Set(docs.map((d) => d._id))

// References: drop dangling ones, make references to draft-only documents weak.
let dropped = 0
let weakened = 0
const fixRefs = (value: any): any => {
  if (Array.isArray(value)) {
    return value.map(fixRefs).filter((v) => v !== DROP)
  }
  if (value && typeof value === 'object') {
    if (value._type === 'reference' && typeof value._ref === 'string') {
      if (!existing.has(value._ref)) {
        dropped++
        return DROP
      }
      if (!published.has(value._ref)) {
        weakened++
        return {...value, _weak: true, _strengthenOnPublish: {type: docs.find((d) => d._id === value._ref)?._type}}
      }
      return value
    }
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) {
      if (v === undefined) continue
      const fixed = fixRefs(v)
      if (fixed === DROP) continue
      out[k] = fixed
    }
    return out
  }
  return value
}
const DROP = Symbol('drop')

const final = docs.map((d) => {
  const {__draft, ...rest} = d
  const fixed = fixRefs(rest)
  if (__draft) fixed._id = `drafts.${d._id}`
  return fixed
})

// French (Canada): fill `fr` from the translation memory (scripts/seed/i18n/fr-ca.json).
const translation = applyMemory(final, loadMemory())

const outDir = path.resolve(__dirname, '../../seed')
fs.mkdirSync(outDir, {recursive: true})
const outFile = path.join(outDir, 'production.ndjson')
fs.writeFileSync(outFile, final.map((d) => JSON.stringify(d)).join('\n') + '\n')

const counts: Record<string, {published: number; draft: number}> = {}
for (const d of final) {
  const c = (counts[d._type] ??= {published: 0, draft: 0})
  if (String(d._id).startsWith('drafts.')) c.draft++
  else c.published++
}
const assets = new Set((fs.readFileSync(outFile, 'utf8').match(/image@[^"]+/g) ?? []))
const missing = [...assets].filter((a) => a.startsWith('image@file://') && !fs.existsSync(decodeURI(a.slice('image@file://'.length))))
if (missing.length) {
  console.error(`Missing local images:\n${missing.join('\n')}`)
  process.exitCode = 1
}
console.table(counts)
console.log(`Wrote ${final.length} documents (${assets.size} unique images) to ${path.relative(process.cwd(), outFile)}`)
console.log(`References: ${dropped} dangling dropped, ${weakened} pointing at drafts made weak`)
console.log(`Form recipients: ${recipients.join(', ')}`)
console.log(`French: ${translation.applied} fields translated, ${translation.missing.length} strings without a translation (pnpm seed:i18n status)`)
