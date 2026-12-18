import 'server-only'
import { randomBytes } from 'node:crypto'
import type { WrappedStats } from '@/lib/stats/compute-stats'
import type { CreateReportPayload } from '@/lib/types/chat'
import type { Block, ChunkNotes } from '@/lib/report/types'
import type { FillerQuote } from '@/lib/report/filler'
import type { ValidationReport } from '@/lib/report/validate'
import { assertNoError, getSupabaseAdmin } from './admin'
import type { ChatRow, NoteRow, ReportRow, SectionRow } from './rows'

const db = () => getSupabaseAdmin()

export function newPublicId(): string {
  return randomBytes(24).toString('base64url')
}

export async function createReport(input: {
  payload: CreateReportPayload
  stats: WrappedStats
}): Promise<{ id: string; publicId: string }> {
  const { payload, stats } = input
  const publicId = newPublicId()
  const { data, error } = await db()
    .from('reports')
    .insert({
      public_id: publicId,
      persona: payload.persona,
      category: payload.category,
      language: payload.language,
      chat_name: payload.chatName,
      me: payload.me,
      message_count: stats.total,
      participants: payload.participants,
      stats,
    })
    .select('id')
    .single()
  assertNoError('createReport', error)
  const id = (data as { id: string }).id

  const chat = await db()
    .from('report_chats')
    .insert({ report_id: id, participants: payload.participants, messages: payload.messages })
  if (chat.error) {
    await db().from('reports').delete().eq('id', id)
    assertNoError('createReport.chat', chat.error)
  }
  return { id, publicId }
}

export async function getReportByPublicId(publicId: string): Promise<ReportRow | null> {
  const { data, error } = await db()
    .from('reports')
    .select('*')
    .eq('public_id', publicId)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()
  assertNoError('getReportByPublicId', error)
  return data as ReportRow | null
}

export async function getReportById(id: string): Promise<ReportRow | null> {
  const { data, error } = await db().from('reports').select('*').eq('id', id).maybeSingle()
  assertNoError('getReportById', error)
  return data as ReportRow | null
}

/** Mengklaim laporan untuk diproses: yang antre, atau yang macet lebih lama dari batas. */
export async function claimReport(id: string, staleBefore: Date): Promise<boolean> {
  const { data, error } = await db()
    .from('reports')
    .update({ status: 'processing', error_code: null })
    .eq('id', id)
    .or(`status.eq.queued,and(status.eq.processing,updated_at.lt.${staleBefore.toISOString()})`)
    .select('id')
  assertNoError('claimReport', error)
  return (data ?? []).length === 1
}

export async function findRunnableReportIds(staleBefore: Date, limit: number): Promise<string[]> {
  const { data, error } = await db()
    .from('reports')
    .select('id')
    .or(`status.eq.queued,and(status.eq.processing,updated_at.lt.${staleBefore.toISOString()})`)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: true })
    .limit(limit)
  assertNoError('findRunnableReportIds', error)
  return (data ?? []).map((r: { id: string }) => r.id)
}

export async function updateProgress(id: string, stage: string, progress: number): Promise<void> {
  const { error } = await db().from('reports').update({ stage, progress }).eq('id', id)
  assertNoError('updateProgress', error)
}

export async function getChat(id: string): Promise<ChatRow | null> {
  const { data, error } = await db().from('report_chats').select('*').eq('report_id', id).maybeSingle()
  assertNoError('getChat', error)
  return data as ChatRow | null
}

export async function listNotes(id: string): Promise<NoteRow[]> {
  const { data, error } = await db().from('report_notes').select('*').eq('report_id', id).order('idx')
  assertNoError('listNotes', error)
  return (data ?? []) as NoteRow[]
}

export async function saveNote(id: string, idx: number, notes: ChunkNotes): Promise<void> {
  const { error } = await db().from('report_notes').upsert({ report_id: id, idx, notes })
  assertNoError('saveNote', error)
}

export async function listSections(id: string): Promise<SectionRow[]> {
  const { data, error } = await db().from('report_sections').select('*').eq('report_id', id).order('position')
  assertNoError('listSections', error)
  return (data ?? []) as SectionRow[]
}

export async function saveSkeleton(
  id: string,
  skeleton: { title: string; grade: string | null; nextIdeas: string[] },
  sections: {
    key: string
    title: string | null
    subtitle: string | null
    teaser: string | null
    isFree: boolean
    blocks: Block[]
    done: boolean
  }[],
): Promise<void> {
  const report = await db()
    .from('reports')
    .update({ title: skeleton.title, grade: skeleton.grade, next_ideas: skeleton.nextIdeas })
    .eq('id', id)
  assertNoError('saveSkeleton.report', report.error)

  const rows = sections.map((s, position) => ({
    report_id: id,
    position,
    key: s.key,
    title: s.title,
    subtitle: s.subtitle,
    teaser: s.teaser,
    is_free: s.isFree,
    status: s.done ? 'done' : 'pending',
    blocks: s.blocks,
  }))
  const { error } = await db().from('report_sections').upsert(rows)
  assertNoError('saveSkeleton.sections', error)
}

export async function saveSectionBlocks(id: string, position: number, blocks: Block[]): Promise<void> {
  const { error } = await db()
    .from('report_sections')
    .update({ blocks, status: 'done' })
    .eq('report_id', id)
    .eq('position', position)
  assertNoError('saveSectionBlocks', error)
}

export async function finishReport(
  id: string,
  input: { fillerPool: FillerQuote[]; validation: ValidationReport; chatRetentionHours: number },
): Promise<void> {
  const { error } = await db()
    .from('reports')
    .update({
      status: 'done',
      stage: 'selesai',
      progress: 100,
      filler_pool: input.fillerPool,
      validation: input.validation,
      error_code: null,
    })
    .eq('id', id)
  assertNoError('finishReport', error)
  const expires = new Date(Date.now() + input.chatRetentionHours * 3_600_000).toISOString()
  const chat = await db().from('report_chats').update({ expires_at: expires }).eq('report_id', id)
  assertNoError('finishReport.chat', chat.error)
}

export async function failReport(id: string, errorCode: string): Promise<void> {
  const { error } = await db().from('reports').update({ status: 'failed', error_code: errorCode }).eq('id', id)
  assertNoError('failReport', error)
}

export async function setUnlocked(publicId: string): Promise<boolean> {
  const { data, error } = await db().from('reports').update({ unlocked: true }).eq('public_id', publicId).select('id')
  assertNoError('setUnlocked', error)
  return (data ?? []).length === 1
}

/** Menghapus laporan beserta chat, catatan, dan bagiannya (cascade) dalam satu pernyataan. */
export async function deleteReport(publicId: string): Promise<boolean> {
  const { data, error } = await db().from('reports').delete().eq('public_id', publicId).select('id')
  assertNoError('deleteReport', error)
  return (data ?? []).length === 1
}

export async function recordLlmCall(call: {
  reportId: string | null
  stage: string
  model: string
  messageCount: number | null
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
  durationMs: number
}): Promise<void> {
  const { error } = await db().from('llm_calls').insert({
    report_id: call.reportId,
    stage: call.stage,
    model: call.model,
    message_count: call.messageCount,
    input_tokens: call.inputTokens,
    output_tokens: call.outputTokens,
    cache_read_tokens: call.cacheReadTokens,
    cache_write_tokens: call.cacheWriteTokens,
    duration_ms: call.durationMs,
  })
  assertNoError('recordLlmCall', error)
}

export async function listLlmCalls(reportId: string) {
  const { data, error } = await db().from('llm_calls').select('*').eq('report_id', reportId).order('id')
  assertNoError('listLlmCalls', error)
  return (data ?? []) as {
    stage: string
    model: string
    input_tokens: number
    output_tokens: number
    cache_read_tokens: number
    cache_write_tokens: number
    duration_ms: number
  }[]
}
