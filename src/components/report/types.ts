import type { PublicReport } from '@/lib/report/types'

export type ReportState =
  | { kind: 'loading' }
  | { kind: 'processing'; stage: string | null; progress: number }
  | { kind: 'failed'; code: string | null }
  | { kind: 'missing' }
  | { kind: 'deleted' }
  | { kind: 'ready'; report: PublicReport }

export interface ApiEnvelope<T> {
  data?: T
  error?: { code: string; message: string }
}
