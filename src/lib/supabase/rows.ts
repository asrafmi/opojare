import type { WrappedStats } from '@/lib/stats/compute-stats'
import type { PersonaId, WireMessage } from '@/lib/types/chat'
import type { Block, ChunkNotes } from '@/lib/report/types'
import type { FillerQuote } from '@/lib/report/filler'
import type { ValidationReport } from '@/lib/report/validate'

export type ReportStatus = 'queued' | 'processing' | 'done' | 'failed'

export interface ReportRow {
  id: string
  public_id: string
  persona: PersonaId
  category: string
  language: 'id' | 'en'
  status: ReportStatus
  stage: string | null
  progress: number
  error_code: string | null
  chat_name: string | null
  me: string
  message_count: number
  participants: string[]
  stats: WrappedStats | null
  title: string | null
  grade: string | null
  next_ideas: string[]
  filler_pool: FillerQuote[]
  validation: ValidationReport | null
  unlocked: boolean
  created_at: string
  updated_at: string
  expires_at: string
}

export interface ChatRow {
  report_id: string
  participants: string[]
  messages: WireMessage[]
  expires_at: string
}

export interface NoteRow {
  report_id: string
  idx: number
  notes: ChunkNotes
}

export interface SectionRow {
  report_id: string
  position: number
  key: string
  title: string | null
  subtitle: string | null
  teaser: string | null
  is_free: boolean
  status: 'pending' | 'done'
  blocks: Block[]
}

export interface OrderRow {
  id: string
  ref: string
  report_id: string | null
  status: 'pending' | 'paid' | 'expired' | 'failed'
  amount: number
  provider_session_id: string | null
  provider_transaction_id: string | null
  payment_url: string | null
  channel: string | null
  fee: number | null
  paid_at: string | null
  expires_at: string
  created_at: string
  updated_at: string
}
