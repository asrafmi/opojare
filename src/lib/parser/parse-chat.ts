import type { ChatMessage, MediaKind, ParsedChat } from '@/lib/types/chat'

const INVISIBLE = /[\u200e\u200f\u202a-\u202e\ufeff]/g
const SPACE_LIKE = /[\u202f\u00a0]/g

const DATE = String.raw`(\d{1,4}[/.\-]\d{1,2}[/.\-]\d{1,4})`
const TIME = String.raw`(\d{1,2}[.:]\d{2}(?:[.:]\d{2})?)(?:\s*([AaPp]\.?\s?[Mm]\.?))?`
const ANDROID_HEADER = new RegExp(String.raw`^${DATE},?\s+${TIME}\s+-\s+([\s\S]*)$`)
const IOS_HEADER = new RegExp(String.raw`^\[${DATE},?\s+${TIME}\]\s+([\s\S]*)$`)

const SYSTEM_PHRASE =
  /\b(joined|left|added|removed|changed|created group|created this group|you were added|mengubah|menambahkan|menambah|bergabung|keluar|membuat grup|menghapus|dihapus oleh|menghapus anggota)\b|end-to-end|terenkripsi|security code|kode keamanan/i
const MEDIA_LINE =
  /^(<media omitted>|<media tidak disertakan>|<attached: .*>|<lampiran: .*>|(image|video|audio|sticker|gif|document|contact card|gambar|stiker|dokumen|kontak|voice call|panggilan suara) (omitted|tidak disertakan))$/i
const DELETED_LINE =
  /^(this message was deleted|you deleted this message|pesan ini telah dihapus|anda menghapus pesan ini|pesan ini dihapus)\.?$/i
const EDITED_SUFFIX = /\s*<(this message was edited|pesan ini telah diedit|pesan ini diedit)>\s*$/i

type DateOrder = 'dmy' | 'mdy' | 'ymd'

interface RawHeader {
  date: string
  time: string
  ampm?: string
  body: string
  platform: 'android' | 'ios'
}

function clean(line: string): string {
  return line.replace(INVISIBLE, '').replace(SPACE_LIKE, ' ').replace(/\r$/, '')
}

function matchHeader(line: string): RawHeader | null {
  const ios = IOS_HEADER.exec(line)
  if (ios) return { date: ios[1], time: ios[2], ampm: ios[3], body: ios[4], platform: 'ios' }
  const android = ANDROID_HEADER.exec(line)
  if (android) return { date: android[1], time: android[2], ampm: android[3], body: android[4], platform: 'android' }
  return null
}

function detectDateOrder(headers: RawHeader[]): DateOrder {
  let max0 = 0
  let max1 = 0
  for (const h of headers) {
    const parts = h.date.split(/[/.\-]/)
    if (parts[0].length === 4) return 'ymd'
    max0 = Math.max(max0, Number(parts[0]))
    max1 = Math.max(max1, Number(parts[1]))
  }
  if (max0 > 12) return 'dmy'
  if (max1 > 12) return 'mdy'
  return 'dmy'
}

function toTimestamp(header: RawHeader, order: DateOrder): number | null {
  const parts = header.date.split(/[/.\-]/).map(Number)
  const [yRaw, m, d] =
    order === 'ymd' ? parts : order === 'mdy' ? [parts[2], parts[0], parts[1]] : [parts[2], parts[1], parts[0]]
  const y = yRaw < 100 ? yRaw + 2000 : yRaw
  const [hRaw, min, sec = 0] = header.time.split(/[.:]/).map(Number)
  let h = hRaw
  const ampm = header.ampm?.toLowerCase().replace(/[.\s]/g, '')
  if (ampm === 'pm' && h < 12) h += 12
  if (ampm === 'am' && h === 12) h = 0
  if (m < 1 || m > 12 || d < 1 || d > 31 || h > 23 || min > 59) return null
  return Date.UTC(y, m - 1, d, h, min, sec)
}

function mediaKindOf(text: string): MediaKind {
  const t = text.toLowerCase()
  if (/sticker|stiker|\.webp/.test(t)) return 'sticker'
  if (/audio|ptt|\.opus|voice|suara/.test(t)) return 'audio'
  if (/video|\.mp4/.test(t)) return 'video'
  if (/image|gambar|\.jpg|\.jpeg|\.png|photo|foto/.test(t)) return 'image'
  return 'other'
}

function classify(rawBody: string): Pick<ChatMessage, 'sender' | 'text' | 'kind' | 'media'> {
  const body = rawBody.trim()
  const split = /^([^:]{1,80}?):\s([\s\S]*)$/.exec(body)
  const candidate = split?.[1] ?? ''
  const isSystem = !split || SYSTEM_PHRASE.test(candidate) || /["“”]/.test(candidate)
  if (isSystem) return { sender: null, text: body, kind: 'system' }

  const text = split![2].replace(EDITED_SUFFIX, '').trim()
  if (MEDIA_LINE.test(text)) return { sender: candidate.trim(), text: '', kind: 'media', media: mediaKindOf(text) }
  if (DELETED_LINE.test(text)) return { sender: candidate.trim(), text: '', kind: 'deleted' }
  return { sender: candidate.trim(), text, kind: 'text' }
}

export function parseChatText(raw: string, chatName: string | null = null): ParsedChat {
  const lines = raw.split('\n').map(clean)
  const headers = lines.map(matchHeader)
  const order = detectDateOrder(headers.filter((h): h is RawHeader => h !== null))

  const drafts: { ts: number; body: string }[] = []
  const platformVotes = { android: 0, ios: 0 }
  lines.forEach((line, i) => {
    const header = headers[i]
    const ts = header ? toTimestamp(header, order) : null
    if (header && ts !== null) {
      platformVotes[header.platform]++
      drafts.push({ ts, body: header.body })
    } else if (drafts.length > 0) {
      drafts[drafts.length - 1].body += `\n${line}`
    }
  })

  const messages: ChatMessage[] = drafts.map((draft, id) => ({ id, ts: draft.ts, ...classify(draft.body) }))
  const senders = new Set(messages.map((m) => m.sender).filter((s): s is string => s !== null))
  const platform = platformVotes.ios > platformVotes.android ? 'ios' : platformVotes.android > 0 ? 'android' : 'unknown'
  return { messages, chatName, isGroup: senders.size > 2, platform }
}
