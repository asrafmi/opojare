import { isSensitiveText } from '@/lib/privacy/sensitive'
import { maskSensitiveText } from '@/lib/privacy/mask'
import { dateKey, type WrappedStats } from '@/lib/stats/compute-stats'
import type { ChatMessage } from '@/lib/types/chat'
import type { Block, RawBlock } from './types'

const MAX_QUOTE_CHARS = 300
const MAX_NOTES_PER_SECTION = 3
const MONTHS =
  'januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|agt|sep|okt|nov|des'
const DATE_PHRASE = new RegExp(String.raw`\b\d{1,2}\s+(?:${MONTHS})[a-z]*\.?(?:\s+\d{4})?`, 'gi')
const CLOCK_PHRASE = /\b(?:jam|pukul)\s+\d{1,2}(?:[.:]\d{2})?|\b\d{1,2}[.:]\d{2}\b/gi
const LETTER_GRADE = /\bnilai\s+[A-E][+-]?\b/i

export function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

function parseNumberToken(token: string): number {
  const cleaned = /^\d{1,3}([.,]\d{3})+$/.test(token) ? token.replace(/[.,]/g, '') : token.replace(',', '.')
  return Number(cleaned)
}

export interface NumberFact {
  label: string
  value: number
}

/** Satu-satunya sumber angka yang boleh muncul di laporan. Dipakai untuk prompt dan validator. */
export function buildNumberFacts(stats: WrappedStats): NumberFact[] {
  const facts: NumberFact[] = [
    { label: 'total pesan', value: stats.total },
    { label: 'jumlah hari sejak pesan pertama sampai terakhir', value: stats.spanDays },
    { label: 'jumlah bulan (dibulatkan)', value: Math.max(1, Math.round(stats.spanDays / 30)) },
    { label: 'jumlah tahun (satu desimal)', value: Math.round((stats.spanDays / 365) * 10) / 10 },
    { label: 'hari aktif', value: stats.activeDays },
    { label: 'rekor pesan dalam satu hari', value: stats.busiestDay.count },
    { label: 'streak terpanjang (hari berturut turut)', value: stats.longestStreak.days },
    { label: 'diam terpanjang (hari)', value: stats.longestSilence.days },
    { label: 'hening sejak pesan terakhir (hari)', value: stats.silentSinceLastDays },
    { label: 'persen pesan setelah jam 22', value: stats.afterTenShare },
    { label: 'total stiker', value: stats.stickers },
    { label: 'total gambar', value: stats.images },
    { label: 'total voice note', value: stats.audio },
    { label: 'total pesan dihapus', value: stats.deleted },
    { label: 'jumlah anggota aktif', value: stats.people.length },
  ]
  for (const p of stats.people) {
    const add = (label: string, value: number | null): void => {
      if (value !== null && value !== 0) facts.push({ label: `${p.name}: ${label}`, value })
    }
    add('jumlah pesan', p.messages)
    add('persen pesan', p.share)
    add('jumlah kata', p.words)
    add('jumlah stiker', p.stickers)
    add('jumlah voice note', p.audio)
    add('pesan dihapus', p.deleted)
    add('memulai obrolan (kali)', p.starts)
    add('median waktu balas (menit)', p.medianReplyMinutes === null ? null : Math.round(p.medianReplyMinutes * 10) / 10)
    add('persen pesan setelah jam 22', p.afterTenShare)
    add('pesan di luar jam kerja atau akhir pekan', p.offHours)
    add('pesan singkat noted/siap/otw/oke', p.ack)
    add('jumlah mention (@)', p.mentionsMade)
    add('kata sayang', p.sayang)
    add('kata maaf', p.maaf)
    add('kata capek', p.capek)
    add('jumlah kata di pesan terpanjang', p.longest?.words ?? null)
  }
  stats.topEmoji.forEach((e) => facts.push({ label: `emoji ${e.emoji} dipakai`, value: e.count }))
  stats.hours.forEach((count, hour) => count > 0 && facts.push({ label: `pesan pada jam ${hour}`, value: count }))
  return facts
}

export function allowedNumbers(stats: WrappedStats): Set<number> {
  const allowed = new Set<number>()
  for (const { value } of buildNumberFacts(stats)) {
    allowed.add(value)
    allowed.add(Math.round(value))
  }
  const firstYear = Number(dateKey(stats.firstTs).slice(0, 4))
  const lastYear = Number(dateKey(stats.lastTs).slice(0, 4))
  for (let y = firstYear; y <= lastYear; y++) allowed.add(y)
  return allowed
}

function hasUnknownNumber(sentence: string, allowed: Set<number>): boolean {
  const stripped = sentence.replace(DATE_PHRASE, ' ').replace(CLOCK_PHRASE, ' ')
  const tokens = stripped.match(/\d+(?:[.,]\d+)*/g) ?? []
  return tokens.some((token) => !allowed.has(parseNumberToken(token)))
}

function splitSentences(paragraph: string): string[] {
  return paragraph.split(/(?<=[.!?…])\s+(?=[\p{Lu}"“*(])/u)
}

function hasUnverifiedInlineQuote(sentence: string, corpus: string): boolean {
  const quoted = [...sentence.matchAll(/[“"]([^”"]{12,})[”"]/g)].map((m) => normalizeForMatch(m[1]))
  return quoted.some((q) => q.split(' ').length >= 3 && !corpus.includes(q.replace(/[.,!?…]+$/, '')))
}

export interface ValidationReport {
  droppedSentences: number
  droppedQuotes: number
  droppedNotes: number
}

export interface ValidationContext {
  stats: WrappedStats
  messages: ChatMessage[]
  corpus: string
  allowed: Set<number>
  persona: 'mas-topik' | 'mbak-gendis'
}

export function buildValidationContext(
  stats: WrappedStats,
  messages: ChatMessage[],
  persona: ValidationContext['persona'],
): ValidationContext {
  const corpus = messages.map((m) => normalizeForMatch(m.text)).join('\n')
  return { stats, messages, corpus, allowed: allowedNumbers(stats), persona }
}

export function validateBlocks(raw: RawBlock[], ctx: ValidationContext): { blocks: Block[]; report: ValidationReport } {
  const report: ValidationReport = { droppedSentences: 0, droppedQuotes: 0, droppedNotes: 0 }
  const blocks: Block[] = []
  let notes = 0

  for (const block of raw) {
    if (block.type === 'quote') {
      const m = ctx.messages[block.msgId]
      const isUsable =
        m &&
        m.id === block.msgId &&
        m.kind === 'text' &&
        m.sender &&
        m.text.length > 0 &&
        m.text.length <= MAX_QUOTE_CHARS
      if (!isUsable) {
        report.droppedQuotes++
        continue
      }
      const wantsNote = block.note && notes < MAX_NOTES_PER_SECTION && !isSensitiveText(m.text)
      if (block.note && !wantsNote) report.droppedNotes++
      if (wantsNote) notes++
      blocks.push({
        type: 'quote',
        id: m.id,
        sender: m.sender as string,
        text: maskSensitiveText(m.text),
        ts: m.ts,
        ...(wantsNote ? { note: maskSensitiveText(block.note as string) } : {}),
      })
      continue
    }

    if (block.type === 'h3') {
      const grade = ctx.persona === 'mas-topik' ? block.grade : undefined
      blocks.push({ type: 'h3', text: maskSensitiveText(block.text), ...(grade ? { grade } : {}) })
      continue
    }

    const kept = splitSentences(maskSensitiveText(block.text)).filter((sentence) => {
      const isBad =
        hasUnknownNumber(sentence, ctx.allowed) ||
        hasUnverifiedInlineQuote(sentence, ctx.corpus) ||
        (ctx.persona === 'mbak-gendis' && LETTER_GRADE.test(sentence))
      if (isBad) report.droppedSentences++
      return !isBad
    })
    if (kept.length > 0) blocks.push({ type: 'p', text: kept.join(' ') })
  }
  return { blocks, report }
}
