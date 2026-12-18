import { isSensitiveText } from '@/lib/privacy/sensitive'
import type { ChatMessage } from '@/lib/types/chat'
import type { Block } from './types'

export interface FillerQuote {
  sender: string
  text: string
  ts: number
}

const POOL_SIZE = 40
const MIN_QUOTE_CHARS = 20
const MAX_QUOTE_CHARS = 90

/** Potongan chat netral untuk teks pengisi: tanpa angka, uang, utang, atau kesehatan. */
export function pickFillerPool(messages: ChatMessage[]): FillerQuote[] {
  const candidates = messages.filter(
    (m) =>
      m.kind === 'text' &&
      m.sender &&
      m.text.length >= MIN_QUOTE_CHARS &&
      m.text.length <= MAX_QUOTE_CHARS &&
      !m.text.includes('\n') &&
      !isSensitiveText(m.text),
  )
  const step = Math.max(1, Math.floor(candidates.length / POOL_SIZE))
  return candidates
    .filter((_, i) => i % step === 0)
    .slice(0, POOL_SIZE)
    .map((m) => ({ sender: m.sender as string, text: m.text, ts: m.ts }))
}

function seededRandom(seed: string): () => number {
  let h = 1779033703
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let state = h >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).length
}

export function sentencesOf(blocks: Block[]): string[] {
  return blocks
    .filter((b): b is Extract<Block, { type: 'p' }> => b.type === 'p')
    .flatMap((b) => b.text.split(/(?<=[.!?…])\s+/))
    .map((s) => s.replace(/\*\*/g, '').trim())
    .filter((s) => s.length > 20 && !isSensitiveText(s))
}

/**
 * Membuat blok pengisi yang berbentuk sama dengan blok asli (jumlah paragraf, panjang, kutipan),
 * dari kalimat bagian gratis. Teks asli yang terkunci tidak dipakai sama sekali.
 */
export function buildFillerBlocks(
  realBlocks: Block[],
  freeSentences: string[],
  pool: FillerQuote[],
  seed: string,
): Block[] {
  const random = seededRandom(seed)
  const sentences = shuffle(freeSentences, random)
  const quotes = shuffle(pool, random)
  let sentenceCursor = 0
  let quoteCursor = 0

  const nextSentence = (): string => {
    if (sentences.length === 0) return 'Bagian ini masih terkunci sampai kamu membuka laporan lengkap.'
    return sentences[sentenceCursor++ % sentences.length]
  }

  return realBlocks.map((block): Block => {
    if (block.type === 'h3') return { type: 'h3', text: block.text }
    if (block.type === 'quote') {
      const q =
        quotes.length > 0
          ? quotes[quoteCursor++ % quotes.length]
          : { sender: block.sender, text: 'Bagian ini masih terkunci.', ts: block.ts }
      return { type: 'quote', id: -1, sender: q.sender, text: q.text, ts: q.ts }
    }
    const target = Math.max(12, wordCount(block.text))
    const parts: string[] = []
    let words = 0
    while (words < target && parts.length < 12) {
      const s = nextSentence()
      parts.push(s)
      words += wordCount(s)
    }
    return { type: 'p', text: parts.join(' ') }
  })
}
