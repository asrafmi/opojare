export type MessageKind = 'text' | 'media' | 'deleted' | 'system'
export type MediaKind = 'sticker' | 'image' | 'audio' | 'video' | 'other'

export interface ChatMessage {
  id: number
  /** Epoch ms dari waktu lokal di export (tanpa zona waktu), dibaca dengan getUTC*. */
  ts: number
  sender: string | null
  text: string
  kind: MessageKind
  media?: MediaKind
}

export interface ParsedChat {
  messages: ChatMessage[]
  chatName: string | null
  isGroup: boolean
  platform: 'android' | 'ios' | 'unknown'
}

export interface ParticipantSummary {
  name: string
  messages: number
  share: number
}

export type PersonaId = 'mas-topik' | 'mbak-gendis'
export type CategoryId = 'romantis' | 'grup-teman' | 'sahabat' | 'keluarga' | 'kerja' | 'lainnya'
export type ReportLanguage = 'id' | 'en'

/** Bentuk pesan yang dikirim ke server: tanpa pesan sistem, nama pengirim sebagai indeks. */
export type WireMessage = [
  ts: number,
  senderIndex: number,
  kind: 'text' | 'media' | 'deleted',
  text: string,
  media?: MediaKind,
]

export interface CreateReportPayload {
  category: CategoryId
  persona: PersonaId
  language: ReportLanguage
  ageConfirmed: boolean
  chatName: string | null
  me: string
  participants: string[]
  messages: WireMessage[]
}
