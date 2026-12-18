import { hasSensitiveWord } from '@/lib/privacy/sensitive'
import { dateKey, type WrappedStats } from '@/lib/stats/compute-stats'
import type { ChatMessage } from '@/lib/types/chat'
import type { ChunkNotes } from './types'

const MAX_LINE_TEXT = 400
const MAX_CANDIDATE_CHARS = 200
const MAX_CANDIDATES = 150

const MEDIA_LABEL: Record<string, string> = {
  sticker: '[stiker]',
  image: '[foto]',
  audio: '[voice note]',
  video: '[video]',
  other: '[media]',
}

export function formatLine(m: ChatMessage): string {
  const when = new Date(m.ts).toISOString().slice(0, 16).replace('T', ' ')
  let body: string
  if (m.kind === 'media') body = MEDIA_LABEL[m.media ?? 'other']
  else if (m.kind === 'deleted') body = '[pesan dihapus]'
  else body = m.text.replace(/\n/g, ' ⏎ ').slice(0, MAX_LINE_TEXT)
  return `#${m.id} [${when}] ${m.sender}: ${body}`
}

export function buildTranscript(messages: ChatMessage[]): string {
  return messages.map(formatLine).join('\n')
}

/** Memecah chat per bulan, menggabung bulan berurutan selama muat di batas karakter. */
export function buildChunks(messages: ChatMessage[], maxChars: number): string[] {
  const byMonth = new Map<string, string[]>()
  for (const m of messages) {
    const month = dateKey(m.ts).slice(0, 7)
    const lines = byMonth.get(month) ?? []
    lines.push(formatLine(m))
    byMonth.set(month, lines)
  }

  const chunks: string[] = []
  let current: string[] = []
  let size = 0
  const flush = (): void => {
    if (current.length > 0) chunks.push(current.join('\n'))
    current = []
    size = 0
  }
  for (const lines of [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, l]) => l)) {
    for (const line of lines) {
      if (size + line.length + 1 > maxChars) flush()
      current.push(line)
      size += line.length + 1
    }
    if (size > maxChars * 0.7) flush()
  }
  flush()
  return chunks
}

export function candidateQuotes(messages: ChatMessage[], stats: WrappedStats, notes: ChunkNotes[]): string {
  const ids = new Set<number>()
  for (const n of notes) n.quotes.forEach((q) => ids.add(q.id))
  stats.firstMessages.forEach((s) => ids.add(s.id))
  stats.lastMessages.forEach((s) => ids.add(s.id))
  stats.people.forEach((p) => p.longest && ids.add(p.longest.id))

  const lines: string[] = []
  for (const id of ids) {
    const m = messages[id]
    const isUsable =
      m && m.id === id && m.kind === 'text' && m.text.length <= MAX_CANDIDATE_CHARS && !hasSensitiveWord(m.text)
    if (isUsable) lines.push(`#${m.id} ${m.sender} (${dateKey(m.ts)}): ${m.text.replace(/\n/g, ' ⏎ ')}`)
    if (lines.length >= MAX_CANDIDATES) break
  }
  return lines.join('\n')
}
