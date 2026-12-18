// Menjalankan pipeline laporan pada fixture sintetis dengan Anthropic API sungguhan (tanpa database).
// Memakai: pnpm eval [office-group|couple] . Hasil ditulis ke eval-output/ (tidak di-commit).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { createLlm, type LlmUsage } from '../src/lib/llm/client'
import { parseChatText } from '../src/lib/parser/parse-chat'
import { maskChat } from '../src/lib/privacy/mask'
import { createMemoryStore } from '../src/lib/report/memory-store'
import { runPipeline } from '../src/lib/report/pipeline'
import { computeStats } from '../src/lib/stats/compute-stats'
import type { PersonaId } from '../src/lib/types/chat'
import { llmEnv } from '../src/lib/env'
import { loadEnvLocal } from './load-env.mjs'

loadEnvLocal()

const name = process.argv[2] ?? 'office-group'
const persona: PersonaId = name === 'couple' ? 'mbak-gendis' : 'mas-topik'
const me = name === 'couple' ? 'Laras' : 'Dimas'

const parsed = maskChat(parseChatText(readFileSync(join('fixtures', `${name}.txt`), 'utf8'), name))
const messages = parsed.messages.filter((m) => m.kind !== 'system' && m.sender !== null).map((m, id) => ({ ...m, id }))
const stats = computeStats(messages)

const usages: LlmUsage[] = []
const llm = createLlm((u) => {
  usages.push(u)
  console.log(
    `  ${u.stage} (${u.model}) in=${u.inputTokens} out=${u.outputTokens} cacheRead=${u.cacheReadTokens} ${u.durationMs}ms`,
  )
})
const store = createMemoryStore()
const env = llmEnv()

console.log(`Eval ${name}: ${stats.total} pesan, persona ${persona}`)
const started = Date.now()
const outcome = await runPipeline(
  {
    persona,
    language: 'id',
    me,
    chatName: name === 'couple' ? null : 'Tim Kerja Keras',
    messages,
    stats,
    isGroup: messages.length > 0 && stats.people.length > 2,
  },
  {
    llm,
    store,
    config: {
      notesModel: env.notesModel,
      writerModel: env.writerModel,
      notesMaxTokens: env.notesMaxTokens,
      skeletonMaxTokens: env.skeletonMaxTokens,
      sectionMaxTokens: env.sectionMaxTokens,
      chunkChars: env.chunkChars,
      freeSections: 2,
      onEvent: (event, fields) => console.log(`  ! ${event} ${JSON.stringify(fields)}`),
    },
  },
)

const sum = (key: keyof LlmUsage): number => usages.reduce((a, u) => a + Number(u[key]), 0)
const perThousand = (n: number): number => Math.round((n / stats.total) * 1000)
console.log(`\nHasil: ${outcome} dalam ${Math.round((Date.now() - started) / 1000)} detik`)
console.log(
  `Token total: input=${sum('inputTokens')} output=${sum('outputTokens')} cacheRead=${sum('cacheReadTokens')} cacheWrite=${sum('cacheWriteTokens')}`,
)
console.log(`Per 1.000 pesan: input=${perThousand(sum('inputTokens'))} output=${perThousand(sum('outputTokens'))}`)
console.log('Validasi:', JSON.stringify(store.result?.validation))

mkdirSync('eval-output', { recursive: true })
const md: string[] = [
  `# ${store.meta?.title ?? '(tanpa judul)'}`,
  store.meta?.grade ? `Nilai: ${store.meta.grade}\n` : '',
]
for (const s of store.sections) {
  md.push(`\n## ${s.title ?? '(intro)'}${s.isFree ? ' [gratis]' : ''}`)
  if (s.subtitle) md.push(`_${s.subtitle}_`)
  for (const b of s.blocks) {
    if (b.type === 'p') md.push(`\n${b.text}`)
    else if (b.type === 'h3') md.push(`\n### ${b.text}${b.grade ? ` (${b.grade})` : ''}`)
    else md.push(`\n> ${b.sender}: ${b.text}${b.note ? `  _(${b.note})_` : ''}`)
  }
}
writeFileSync(join('eval-output', `${name}.md`), md.join('\n'))
console.log(`Laporan ditulis ke eval-output/${name}.md`)
