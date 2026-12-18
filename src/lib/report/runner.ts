import 'server-only'
import { limitsEnv, llmEnv } from '@/lib/env'
import { createLlm } from '@/lib/llm/client'
import { LlmTruncatedError } from '@/lib/llm/json'
import { log } from '@/lib/log'
import { computeStats } from '@/lib/stats/compute-stats'
import { fromWireMessages } from '@/lib/parser/participants'
import {
  claimReport,
  failReport,
  findRunnableReportIds,
  getChat,
  getReportById,
  recordLlmCall,
} from '@/lib/supabase/reports'
import { PipelineError, runPipeline, type PipelineConfig } from './pipeline'
import { createSupabaseStore } from './supabase-store'

const running = new Set<string>()

function staleBefore(): Date {
  return new Date(Date.now() - limitsEnv().staleProcessingMinutes * 60_000)
}

function pipelineConfig(): PipelineConfig {
  const llm = llmEnv()
  return {
    notesModel: llm.notesModel,
    writerModel: llm.writerModel,
    notesMaxTokens: llm.notesMaxTokens,
    skeletonMaxTokens: llm.skeletonMaxTokens,
    sectionMaxTokens: llm.sectionMaxTokens,
    chunkChars: llm.chunkChars,
    freeSections: limitsEnv().freeSections,
    onEvent: (event, fields) => log.warn(event, fields),
  }
}

function errorCodeOf(error: unknown): string {
  if (error instanceof PipelineError) return error.code
  if (error instanceof LlmTruncatedError) return 'llm_truncated'
  return 'pipeline_failed'
}

async function execute(reportId: string): Promise<void> {
  const report = await getReportById(reportId)
  const chat = await getChat(reportId)
  if (!report || !chat) {
    await failReport(reportId, 'chat_missing')
    return
  }

  const messages = fromWireMessages(chat.participants, chat.messages)
  const stats = report.stats ?? computeStats(messages)
  const limits = limitsEnv()
  const store = createSupabaseStore(reportId, limits.chatRetentionHours)
  const started = Date.now()

  const outcome = await runPipeline(
    {
      persona: report.persona,
      language: report.language,
      me: report.me,
      chatName: report.chat_name,
      messages,
      stats,
      isGroup: chat.participants.length > 2,
    },
    {
      llm: createLlm((usage) => recordLlmCall({ ...usage, reportId, messageCount: stats.total })),
      store,
      config: pipelineConfig(),
    },
  )

  if (outcome === 'refused') await failReport(reportId, 'refused_minor')
  log.info('report.finished', { reportId, outcome, durationMs: Date.now() - started, messages: stats.total })
}

/** Mengerjakan satu laporan di proses ini. Mengembalikan false bila penuh atau sudah diklaim pihak lain. */
export async function runReport(reportId: string): Promise<boolean> {
  if (running.has(reportId) || running.size >= limitsEnv().maxConcurrentReports) return false
  if (!(await claimReport(reportId, staleBefore()))) return false

  running.add(reportId)
  try {
    await execute(reportId)
  } catch (error) {
    const code = errorCodeOf(error)
    log.error('report.failed', { reportId, code, reason: error instanceof Error ? error.name : 'unknown' })
    await failReport(reportId, code).catch(() => undefined)
  } finally {
    running.delete(reportId)
  }
  return true
}

/** Mengambil laporan antre (atau yang macet) selama masih ada kapasitas. Dipanggil dari `after()`. */
export async function kickQueued(): Promise<void> {
  const capacity = limitsEnv().maxConcurrentReports - running.size
  if (capacity <= 0) return
  const ids = (await findRunnableReportIds(staleBefore(), capacity + running.size)).filter((id) => !running.has(id))
  await Promise.all(ids.slice(0, capacity).map((id) => runReport(id)))
}
