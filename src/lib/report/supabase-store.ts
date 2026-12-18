import 'server-only'
import {
  finishReport,
  listNotes,
  listSections,
  saveNote,
  saveSectionBlocks,
  saveSkeleton,
  updateProgress,
} from '@/lib/supabase/reports'
import type { PipelineStore } from './pipeline'

export function createSupabaseStore(reportId: string, chatRetentionHours: number): PipelineStore {
  return {
    setProgress: (stage, progress) => updateProgress(reportId, stage, Math.min(99, progress)),

    async loadNotes() {
      const rows = await listNotes(reportId)
      return new Map(rows.map((r) => [r.idx, r.notes]))
    },

    saveNote: (idx, notes) => saveNote(reportId, idx, notes),

    async loadSections() {
      const rows = await listSections(reportId)
      return rows.map((r) => ({
        position: r.position,
        key: r.key,
        title: r.title,
        subtitle: r.subtitle,
        teaser: r.teaser,
        status: r.status,
        blocks: r.blocks,
      }))
    },

    saveSkeleton: (meta, sections) => saveSkeleton(reportId, meta, sections),

    saveSection: (position, blocks) => saveSectionBlocks(reportId, position, blocks),

    finish: ({ fillerPool, validation }) => finishReport(reportId, { fillerPool, validation, chatRetentionHours }),
  }
}
