import type { LlmFn, LlmRequest } from '@/lib/llm/client'
import { LlmJsonError, LlmTruncatedError, parseLlmJson } from '@/lib/llm/json'
import { modeFor, PERSONAS, resolveTitle, type ChatMode, type Persona, type SectionSlot } from '@/lib/personas'
import { dateKey, type WrappedStats } from '@/lib/stats/compute-stats'
import type { ChatMessage, PersonaId, ReportLanguage } from '@/lib/types/chat'
import type { ZodType } from 'zod'
import { pickFillerPool, type FillerQuote } from './filler'
import { loadPrompt } from './prompts'
import { buildChunks, buildTranscript, candidateQuotes } from './transcript'
import { notesSchema, sectionBodySchema, skeletonSchema, type Block, type ChunkNotes, type Skeleton } from './types'
import { buildNumberFacts, buildValidationContext, validateBlocks, type ValidationReport } from './validate'

export interface ReportJob {
  persona: PersonaId
  language: ReportLanguage
  me: string
  chatName: string | null
  messages: ChatMessage[]
  stats: WrappedStats
  isGroup: boolean
}

export interface StoredSectionState {
  position: number
  key: string
  title: string | null
  subtitle: string | null
  teaser: string | null
  status: 'pending' | 'done'
  blocks: Block[]
}

export interface SectionDraft {
  key: string
  title: string | null
  subtitle: string | null
  teaser: string | null
  isFree: boolean
  blocks: Block[]
  done: boolean
}

/** Penyimpanan hasil antara. Implementasinya: Supabase untuk produksi, memori untuk test dan eval. */
export interface PipelineStore {
  setProgress(stage: string, progress: number): Promise<void>
  loadNotes(): Promise<Map<number, ChunkNotes>>
  saveNote(idx: number, notes: ChunkNotes): Promise<void>
  loadSections(): Promise<StoredSectionState[]>
  saveSkeleton(
    meta: { title: string; grade: string | null; nextIdeas: string[] },
    sections: SectionDraft[],
  ): Promise<void>
  saveSection(position: number, blocks: Block[]): Promise<void>
  finish(result: { fillerPool: FillerQuote[]; validation: ValidationReport }): Promise<void>
}

export interface PipelineConfig {
  notesModel: string
  writerModel: string
  notesMaxTokens: number
  skeletonMaxTokens: number
  sectionMaxTokens: number
  chunkChars: number
  freeSections: number
  fullTranscriptChars?: number
  sectionConcurrency?: number
  /** Kejadian non-fatal (mis. retry). Isinya hanya kode dan alasan teknis, tanpa isi chat. */
  onEvent?: (event: string, fields: Record<string, string>) => void
}

export type PipelineOutcome = 'done' | 'refused'

export class PipelineError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

const DEFAULT_FULL_TRANSCRIPT_CHARS = 90_000
const DEFAULT_SECTION_CONCURRENCY = 3

async function askJson<T>(
  llm: LlmFn,
  request: LlmRequest,
  schema: ZodType<T>,
  onEvent?: PipelineConfig['onEvent'],
): Promise<T> {
  try {
    return parseLlmJson(await llm(request), schema)
  } catch (error) {
    if (!(error instanceof LlmJsonError || error instanceof LlmTruncatedError)) throw error
    const hint =
      error instanceof LlmTruncatedError ? 'terpotong karena terlalu panjang; buat lebih ringkas' : error.message
    onEvent?.('llm.retry', { stage: request.stage, reason: hint })
    const retry = `${request.prompt}\n\nJawaban sebelumnya tidak bisa dipakai (${hint}). Kirim ulang HANYA satu objek JSON yang valid.`
    return parseLlmJson(await llm({ ...request, stage: `${request.stage}.retry`, prompt: retry }), schema)
  }
}

async function mapLimit<T>(items: T[], limit: number, worker: (item: T) => Promise<void>): Promise<void> {
  let cursor = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) await worker(items[cursor++])
  })
  await Promise.all(runners)
}

function languageNote(language: ReportLanguage): string {
  return language === 'en'
    ? '\n\nTulis seluruh isi laporan dalam bahasa Inggris yang natural (nama bagian tetap seperti daftar). Aturan lain tetap berlaku.'
    : ''
}

function describeMode(mode: ChatMode): string {
  return mode === 'group' ? 'grup (3 orang atau lebih), Mode Grup' : 'chat berdua, Mode Personal'
}

function buildSharedContext(job: ReportJob, mode: ChatMode, notes: ChunkNotes[], transcript: string | null): string {
  const { stats } = job
  const people = stats.people
    .map((p) => `- ${p.name}${p.name === job.me ? ' (pengunggah, "ini saya")' : ''}`)
    .join('\n')
  const facts = buildNumberFacts(stats)
    .map((f) => `- ${f.label}: ${f.value}`)
    .join('\n')
  const first = stats.firstMessages.map((s) => `#${s.id} ${s.sender}: ${s.text}`).join('\n')
  const last = stats.lastMessages.map((s) => `#${s.id} ${s.sender}: ${s.text}`).join('\n')
  const extras = [
    `Kata khas keseluruhan: ${stats.topWords.join(', ') || '(tidak ada)'}`,
    `Emoji khas: ${stats.topEmoji.map((e) => e.emoji).join(' ') || '(tidak ada)'}`,
    ...stats.people.map((p) => `Kata khas ${p.name}: ${p.topWords.join(', ') || '(tidak ada)'}`),
    `Diam terpanjang: ${stats.longestSilence.from} sampai ${stats.longestSilence.to}`,
    `Hari paling ramai: ${stats.busiestDay.date}`,
  ].join('\n')

  const body = transcript
    ? `## TRANSKRIP LENGKAP\n${transcript}`
    : `## CATATAN PER PERIODE (hasil membaca seluruh chat, berurutan)\n${notes.map((n, i) => `### Periode ${i + 1}\n${JSON.stringify(n)}`).join('\n')}`

  return [
    '# BAHAN LAPORAN',
    `Nama chat: ${job.chatName ?? '(tanpa nama)'}`,
    `Mode: ${describeMode(mode)}`,
    `Rentang: ${dateKey(stats.firstTs)} sampai ${dateKey(stats.lastTs)}`,
    `Peserta:\n${people}`,
    `## ANGKA RESMI (satu satunya angka yang boleh kamu sebut)\n${facts}`,
    `## DETAIL PENDUKUNG\n${extras}\nPesan pertama:\n${first}\nPesan terakhir:\n${last}`,
    body,
    `## KANDIDAT KUTIPAN (msgId yang boleh dipakai di blok quote)\n${candidateQuotes(job.messages, stats, notes)}`,
  ].join('\n\n')
}

function slotList(persona: Persona, slots: SectionSlot[], job: ReportJob): string {
  return slots
    .map((s) => {
      const title = resolveTitle(s, { chat: job.chatName ?? 'Grup Ini', me: job.me })
      return `- key: ${s.key} | judul: ${title ?? '(adaptif, kamu yang menentukan)'} | isi: ${s.guidance}`
    })
    .join('\n')
    .concat(persona.givesGrade ? '\n(Persona ini memberi nilai huruf.)' : '\n(Persona ini TIDAK memberi nilai huruf.)')
}

export async function runPipeline(
  job: ReportJob,
  deps: { llm: LlmFn; store: PipelineStore; config: PipelineConfig },
): Promise<PipelineOutcome> {
  const { llm, store, config } = deps
  const persona = PERSONAS[job.persona]
  const mode = modeFor(job.persona, job.isGroup)
  const slots = persona.slots[mode]
  const validation = buildValidationContext(job.stats, job.messages, job.persona)
  const total: ValidationReport = { droppedSentences: 0, droppedQuotes: 0, droppedNotes: 0 }
  const addReport = (r: ValidationReport): void => {
    total.droppedSentences += r.droppedSentences
    total.droppedQuotes += r.droppedQuotes
    total.droppedNotes += r.droppedNotes
  }

  const system =
    [await loadPrompt('system-common.md'), await loadPrompt(persona.promptFile)].join('\n\n') +
    languageNote(job.language)
  const wordScale = Math.min(1, Math.max(0.5, job.stats.total / 2000))

  // Tahap 1: membaca seluruh chat. Chat kecil dibaca langsung oleh penulis tanpa catatan.
  const transcript = buildTranscript(job.messages)
  const readsDirectly = transcript.length <= (config.fullTranscriptChars ?? DEFAULT_FULL_TRANSCRIPT_CHARS)
  const notes: ChunkNotes[] = []
  if (!readsDirectly) {
    const chunks = buildChunks(job.messages, config.chunkChars)
    const saved = await store.loadNotes()
    const notesPrompt = await loadPrompt('notes.md')
    let doneChunks = saved.size
    await mapLimit(
      chunks.map((text, idx) => ({ text, idx })),
      3,
      async ({ text, idx }) => {
        if (!saved.has(idx)) {
          const result = await askJson(
            llm,
            {
              stage: 'notes',
              model: config.notesModel,
              system: notesPrompt,
              prompt: `Potongan chat periode ${idx + 1} dari ${chunks.length}:\n\n${text}`,
              maxTokens: config.notesMaxTokens,
            },
            notesSchema,
            config.onEvent,
          )
          await store.saveNote(idx, result)
          saved.set(idx, result)
          doneChunks++
        }
        await store.setProgress('membaca chat', 5 + Math.round((doneChunks / chunks.length) * 40))
      },
    )
    notes.push(...[...saved.entries()].sort(([a], [b]) => a - b).map(([, n]) => n))
  }
  const sharedContext = buildSharedContext(job, mode, notes, readsDirectly ? transcript : null)

  // Tahap 2: kerangka (judul, intro, judul semua bagian).
  let existing = await store.loadSections()
  let skeleton: Skeleton | null = null
  if (existing.length === 0) {
    await store.setProgress('menyusun kerangka', 48)
    const prompt = [
      await loadPrompt('skeleton.md'),
      `## Petunjuk intro\n${persona.introGuidance[mode]}`,
      `## BAGIAN (urutan tetap)\n${slotList(persona, slots, job)}`,
      persona.wantsNextIdeas[mode] ? 'Isi `nextIdeas` dengan 3 ide laporan lanjutan.' : 'Kosongkan `nextIdeas`.',
      job.persona === 'mbak-gendis'
        ? 'Kalau ada tanda peserta di bawah umur, kembalikan `refused` sesuai aturan persona.'
        : 'Persona ini tidak menolak berdasarkan usia.',
    ].join('\n\n')
    skeleton = await askJson(
      llm,
      {
        stage: 'skeleton',
        model: config.writerModel,
        system,
        sharedContext,
        prompt,
        maxTokens: config.skeletonMaxTokens,
      },
      skeletonSchema,
      config.onEvent,
    )

    if (skeleton.refused) return 'refused'
    if (!skeleton.title || !skeleton.intro) throw new PipelineError('skeleton_incomplete', 'Kerangka tidak lengkap')

    const intro = validateBlocks(
      skeleton.intro.map((text) => ({ type: 'p' as const, text })),
      validation,
    )
    addReport(intro.report)
    const context = { chat: job.chatName ?? 'Grup Ini', me: job.me }
    const drafts: SectionDraft[] = [
      { key: 'intro', title: null, subtitle: null, teaser: null, isFree: true, blocks: intro.blocks, done: true },
      ...slots.map((slot, i): SectionDraft => {
        const planned = skeleton?.sections?.find((s) => s.key === slot.key)
        return {
          key: slot.key,
          title: resolveTitle(slot, context) ?? planned?.title ?? slot.guidance.split(':')[0],
          subtitle: planned?.subtitle ?? null,
          teaser: planned?.teaser ?? null,
          isFree: i + 1 < config.freeSections,
          blocks: [],
          done: false,
        }
      }),
    ]
    await store.saveSkeleton(
      {
        title: skeleton.title,
        grade: persona.givesGrade ? (skeleton.grade ?? null) : null,
        nextIdeas: persona.wantsNextIdeas[mode] ? (skeleton.nextIdeas ?? []) : [],
      },
      drafts,
    )
    existing = drafts.map((d, position) => ({ ...d, position, status: d.done ? 'done' : 'pending' }))
  }

  // Tahap 3: menulis tiap bagian mengikuti kerangka yang sudah dijanjikan.
  const sectionPrompt = await loadPrompt('section.md')
  const pending = existing.filter((s) => s.status === 'pending' && s.key !== 'intro')
  let written = existing.length - pending.length
  const writeSection = async (state: StoredSectionState): Promise<void> => {
    const slot = slots.find((s) => s.key === state.key)
    if (!slot) return
    const words = Math.round(slot.words * wordScale)
    const prompt = [
      sectionPrompt,
      `## Bagian yang harus kamu tulis\nkey: ${slot.key}\nisi yang diminta: ${slot.guidance}\ntarget panjang: sekitar ${words} kata`,
      describeFramework(await store.loadSections(), state.position),
    ].join('\n\n')

    let blocks: Block[] = []
    for (let attempt = 0; attempt < 2 && blocks.length === 0; attempt++) {
      const raw = await askJson(
        llm,
        {
          stage: `section.${slot.key}`,
          model: config.writerModel,
          system,
          sharedContext,
          prompt,
          maxTokens: config.sectionMaxTokens,
        },
        sectionBodySchema,
        config.onEvent,
      )
      const checked = validateBlocks(raw.blocks, validation)
      addReport(checked.report)
      blocks = checked.blocks
    }
    if (blocks.length === 0) throw new PipelineError('section_empty', `Bagian ${slot.key} kosong setelah validasi`)
    await store.saveSection(state.position, blocks)
    written++
    await store.setProgress(
      `menulis bagian (${written} dari ${existing.length})`,
      50 + Math.round((written / existing.length) * 45),
    )
  }

  // Panggilan pertama berjalan sendiri supaya cache bahan terisi, sisanya paralel.
  if (pending.length > 0) {
    await writeSection(pending[0])
    await mapLimit(pending.slice(1), config.sectionConcurrency ?? DEFAULT_SECTION_CONCURRENCY, writeSection)
  }

  await store.finish({ fillerPool: pickFillerPool(job.messages), validation: total })
  return 'done'
}

function describeFramework(sections: StoredSectionState[], position: number): string {
  const outline = sections
    .filter((s) => s.key !== 'intro')
    .map(
      (s) =>
        `${s.position === position ? '>> ' : '- '}${s.title ?? s.key}${s.teaser ? ` | cuplikan yang sudah dijanjikan: ${s.teaser}` : ''}`,
    )
    .join('\n')
  const self = sections.find((s) => s.position === position)
  const intro = sections
    .find((s) => s.key === 'intro')
    ?.blocks.filter((b): b is Extract<Block, { type: 'p' }> => b.type === 'p')
    .map((b) => b.text)
    .join('\n\n')
  return [
    `## Kerangka laporan (bagian yang kamu tulis ditandai >>)\n${outline}`,
    `Judul bagian ini: ${self?.title ?? self?.key}${self?.subtitle ? `, subjudul: ${self.subtitle}` : ''}. Judul dan cuplikan sudah dijanjikan ke pembaca; ikuti.`,
    intro ? `## Intro yang sudah ditulis (untuk callback)\n${intro}` : '',
  ].join('\n\n')
}
