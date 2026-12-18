import type { ChatMessage } from '@/lib/types/chat'
import { isFillerToken } from './stopwords-id'

const HOUR_MS = 3_600_000
const DAY_MS = 86_400_000
const NEW_CONVERSATION_GAP_MS = 6 * HOUR_MS
const REPLY_WINDOW_MS = 12 * HOUR_MS
const MIN_WORD_LENGTH = 3
const ACK_WORDS = new Set([
  'noted',
  'siap',
  'otw',
  'oke',
  'ok',
  'sip',
  'baik',
  'baik,',
  'ya',
  'iya',
  'sendiko',
  'dimengerti',
])
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu

export interface Snippet {
  id: number
  sender: string
  ts: number
  text: string
}

export interface PersonStats {
  name: string
  messages: number
  share: number
  words: number
  stickers: number
  images: number
  audio: number
  deleted: number
  starts: number
  medianReplyMinutes: number | null
  afterTenShare: number
  topWords: string[]
  longest: { id: number; text: string; words: number; ts: number } | null
  offHours: number
  ack: number
  mentionsMade: number
  sayang: number
  maaf: number
  capek: number
}

export interface WrappedStats {
  total: number
  firstTs: number
  lastTs: number
  spanDays: number
  activeDays: number
  perDay: Record<string, number>
  busiestDay: { date: string; count: number }
  longestStreak: { days: number; start: string; end: string }
  longestSilence: { days: number; from: string; to: string }
  silentSinceLastDays: number
  hours: number[]
  afterTenShare: number
  people: PersonStats[]
  firstMessages: Snippet[]
  lastMessages: Snippet[]
  topWords: string[]
  topEmoji: { emoji: string; count: number }[]
  stickers: number
  images: number
  audio: number
  deleted: number
}

export function dateKey(ts: number): string {
  return new Date(ts).toISOString().slice(0, 10)
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

function percent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100)
}

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []).filter(
    (t) => t.length >= MIN_WORD_LENGTH && !/^\d+$/.test(t) && !isFillerToken(t),
  )
}

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

function increment<K>(map: Map<K, number>, key: K, by = 1): void {
  map.set(key, (map.get(key) ?? 0) + by)
}

function topEntries<K>(map: Map<K, number>, limit: number): [K, number][] {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)
}

function isOffHours(ts: number): boolean {
  const date = new Date(ts)
  const day = date.getUTCDay()
  const hour = date.getUTCHours()
  return day === 0 || day === 6 || hour < 8 || hour >= 18
}

function longestRun(days: string[]): { days: number; start: string; end: string } {
  let best = { days: 0, start: '', end: '' }
  let runStart = 0
  for (let i = 0; i < days.length; i++) {
    const isContinuation = i > 0 && Date.parse(days[i]) - Date.parse(days[i - 1]) === DAY_MS
    if (!isContinuation) runStart = i
    const length = i - runStart + 1
    if (length > best.days) best = { days: length, start: days[runStart], end: days[i] }
  }
  return best
}

function snippetOf(m: ChatMessage): Snippet {
  return { id: m.id, sender: m.sender as string, ts: m.ts, text: m.text.slice(0, 240) }
}

export function computeStats(messages: ChatMessage[], now: number = Date.now()): WrappedStats {
  const human = messages
    .filter((m) => m.kind !== 'system' && m.sender !== null)
    .sort((a, b) => a.ts - b.ts || a.id - b.id)
  const hours = new Array<number>(24).fill(0)
  const perDay = new Map<string, number>()
  const emoji = new Map<string, number>()
  const wordCounts = new Map<string, number>()
  const personWords = new Map<string, Map<string, number>>()
  const replyTimes = new Map<string, number[]>()

  const people = new Map<string, PersonStats>()
  const personOf = (name: string): PersonStats => {
    let p = people.get(name)
    if (!p) {
      p = {
        name,
        messages: 0,
        share: 0,
        words: 0,
        stickers: 0,
        images: 0,
        audio: 0,
        deleted: 0,
        starts: 0,
        medianReplyMinutes: null,
        afterTenShare: 0,
        topWords: [],
        longest: null,
        offHours: 0,
        ack: 0,
        mentionsMade: 0,
        sayang: 0,
        maaf: 0,
        capek: 0,
      }
      people.set(name, p)
      personWords.set(name, new Map())
      replyTimes.set(name, [])
    }
    return p
  }
  const afterTen = new Map<string, number>()

  let previous: ChatMessage | null = null
  for (const m of human) {
    const sender = m.sender as string
    const p = personOf(sender)
    p.messages++
    const date = new Date(m.ts)
    hours[date.getUTCHours()]++
    increment(perDay, dateKey(m.ts))
    if (date.getUTCHours() >= 22) increment(afterTen, sender)
    if (isOffHours(m.ts)) p.offHours++

    if (!previous || m.ts - previous.ts > NEW_CONVERSATION_GAP_MS) p.starts++
    else if (previous.sender !== sender && m.ts - previous.ts <= REPLY_WINDOW_MS) {
      replyTimes.get(sender)?.push((m.ts - previous.ts) / 60_000)
    }
    previous = m

    if (m.kind === 'media') {
      if (m.media === 'sticker') p.stickers++
      else if (m.media === 'audio') p.audio++
      else if (m.media === 'image') p.images++
    } else if (m.kind === 'deleted') {
      p.deleted++
    } else {
      const words = countWords(m.text)
      p.words += words
      if (!p.longest || words > p.longest.words) p.longest = { id: m.id, text: m.text, words, ts: m.ts }
      const lower = m.text.toLowerCase()
      if (words <= 2 && lower.split(/\s+/).some((w) => ACK_WORDS.has(w.replace(/[.,!]/g, '')))) p.ack++
      p.mentionsMade += (m.text.match(/@\S+/g) ?? []).length
      p.sayang += (lower.match(/\bsayang\b|\bsyg\b|\bbeb\b|\bayang\b/g) ?? []).length
      p.maaf += (lower.match(/\bmaaf\b|\bmaap\b|\bsorry\b/g) ?? []).length
      p.capek += (lower.match(/\bcapek\b|\bcapai\b|\blelah\b|\bcape\b/g) ?? []).length
      for (const e of m.text.match(EMOJI) ?? []) increment(emoji, e)
      for (const token of tokenize(m.text)) {
        increment(wordCounts, token)
        increment(personWords.get(sender) as Map<string, number>, token)
      }
    }
  }

  const total = human.length
  const peopleList = [...people.values()].sort((a, b) => b.messages - a.messages)
  const personCount = peopleList.length
  const docFrequency = new Map<string, number>()
  for (const words of personWords.values()) for (const w of words.keys()) increment(docFrequency, w)

  for (const p of peopleList) {
    p.share = percent(p.messages, total)
    p.afterTenShare = percent(afterTen.get(p.name) ?? 0, p.messages)
    p.medianReplyMinutes = median(replyTimes.get(p.name) ?? [])
    const scored = [...(personWords.get(p.name) ?? new Map<string, number>()).entries()]
      .filter(([, count]) => count >= 3)
      .map(([word, count]) => ({
        word,
        score: personCount > 1 ? count * Math.log(personCount / (docFrequency.get(word) ?? 1)) : count,
      }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
    p.topWords = scored.slice(0, 3).map((s) => s.word)
  }

  const days = [...perDay.keys()].sort()
  const busiest = topEntries(perDay, 1)[0] ?? ['', 0]
  const first = human[0]
  const last = human[human.length - 1]

  let silence = { days: 0, from: '', to: '' }
  for (let i = 1; i < human.length; i++) {
    const gapDays = Math.floor((human[i].ts - human[i - 1].ts) / DAY_MS)
    if (gapDays > silence.days) silence = { days: gapDays, from: dateKey(human[i - 1].ts), to: dateKey(human[i].ts) }
  }

  const readable = human.filter((m) => m.kind === 'text' && m.text.trim().length > 0)
  const sum = (key: 'stickers' | 'images' | 'audio' | 'deleted'): number =>
    peopleList.reduce((acc, p) => acc + p[key], 0)

  return {
    total,
    firstTs: first?.ts ?? 0,
    lastTs: last?.ts ?? 0,
    spanDays: first && last ? Math.floor((last.ts - first.ts) / DAY_MS) + 1 : 0,
    activeDays: days.length,
    perDay: Object.fromEntries(perDay),
    busiestDay: { date: busiest[0], count: busiest[1] },
    longestStreak: longestRun(days),
    longestSilence: silence,
    silentSinceLastDays: last ? Math.max(0, Math.floor((now - last.ts) / DAY_MS)) : 0,
    hours,
    afterTenShare: percent(
      [...afterTen.values()].reduce((a, b) => a + b, 0),
      total,
    ),
    people: peopleList,
    firstMessages: readable.slice(0, 3).map(snippetOf),
    lastMessages: readable.slice(-3).map(snippetOf),
    topWords: topEntries(wordCounts, 5).map(([w]) => w),
    topEmoji: topEntries(emoji, 4).map(([e, count]) => ({ emoji: e, count })),
    stickers: sum('stickers'),
    images: sum('images'),
    audio: sum('audio'),
    deleted: sum('deleted'),
  }
}
