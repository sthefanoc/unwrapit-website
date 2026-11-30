/**
 * Translation workflow for the seed (French, Canada).
 *
 *   pnpm seed:i18n extract [dir]   # writes untranslated English to dir/chunk-NN.json  ([{id, en, context}])
 *   pnpm seed:i18n merge [dir]     # reads dir/chunk-NN.fr.json ({id: fr}) into scripts/seed/i18n/fr-ca.json
 *   pnpm seed:i18n status          # how much is translated
 *
 * Run `pnpm seed:build` first; extraction reads seed/production.ndjson.
 */
import fs from 'node:fs'
import path from 'node:path'
import {collectUnits, loadMemory, saveMemory, validateTranslation, type Unit} from './i18n'

const [command = 'status', dirArg = 'seed/i18n-work'] = process.argv.slice(2)
const dir = path.resolve(dirArg)
const ndjson = path.resolve(__dirname, '../../seed/production.ndjson')
const words = (s: string) => s.split(/\s+/).filter(Boolean).length

const readUnits = (): Unit[] => {
  const docs = fs.readFileSync(ndjson, 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  return collectUnits(docs)
}

if (command === 'status' || command === 'extract') {
  const memory = loadMemory()
  const units = readUnits()
  const todo = units.filter((u) => !memory[u.id])
  console.log(`${todo.length} strings (${todo.reduce((n, u) => n + words(u.en), 0)} words) have no French yet`)
  if (command === 'extract' && todo.length) {
    fs.mkdirSync(dir, {recursive: true})
    const max = Number(process.env.CHUNK_WORDS || 2800)
    const chunks: Unit[][] = [[]]
    let count = 0
    for (const u of todo) {
      if (count > max && chunks.at(-1)!.length) {
        chunks.push([])
        count = 0
      }
      chunks.at(-1)!.push(u)
      count += words(u.en)
    }
    chunks.forEach((c, i) => fs.writeFileSync(path.join(dir, `chunk-${String(i + 1).padStart(2, '0')}.json`), JSON.stringify(c, null, 1)))
    console.log(`Wrote ${chunks.length} chunks to ${path.relative(process.cwd(), dir)}`)
  }
} else if (command === 'merge') {
  const memory = loadMemory()
  const byId = new Map(readUnits().map((u) => [u.id, u]))
  let added = 0
  const problems: string[] = []
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.fr.json')).sort()) {
    const out: Record<string, string> = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
    const source: Unit[] = JSON.parse(fs.readFileSync(path.join(dir, file.replace('.fr.json', '.json')), 'utf8'))
    for (const u of source) {
      const fr = out[u.id]
      if (fr === undefined) {
        problems.push(`${file} ${u.id}: missing`)
        continue
      }
      const problem = validateTranslation(u.en, fr)
      if (problem) {
        problems.push(`${file} ${u.id}: ${problem}\n   en: ${u.en.slice(0, 160)}\n   fr: ${fr.slice(0, 160)}`)
        continue
      }
      if (!byId.has(u.id)) continue
      memory[u.id] = {en: u.en, fr}
      added++
    }
  }
  saveMemory(memory)
  console.log(`Merged ${added} translations into ${path.relative(process.cwd(), path.resolve(__dirname, 'i18n/fr-ca.json'))}`)
  if (problems.length) {
    console.error(`${problems.length} problems (not merged):\n${problems.join('\n')}`)
    process.exitCode = 1
  }
} else {
  console.error(`Unknown command ${command}`)
  process.exitCode = 1
}
