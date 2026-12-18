import type { FillerQuote } from './filler'
import type { PipelineStore, SectionDraft, StoredSectionState } from './pipeline'
import type { Block, ChunkNotes } from './types'
import type { ValidationReport } from './validate'

export interface MemoryStore extends PipelineStore {
  meta: { title: string; grade: string | null; nextIdeas: string[] } | null
  sections: (SectionDraft & { position: number })[]
  result: { fillerPool: FillerQuote[]; validation: ValidationReport } | null
  progress: { stage: string; progress: number }[]
}

/** Penyimpanan di memori untuk test dan skrip eval, tanpa database. */
export function createMemoryStore(): MemoryStore {
  const notes = new Map<number, ChunkNotes>()
  const store: MemoryStore = {
    meta: null,
    sections: [],
    result: null,
    progress: [],
    async setProgress(stage, progress) {
      store.progress.push({ stage, progress })
    },
    async loadNotes() {
      return new Map(notes)
    },
    async saveNote(idx, value) {
      notes.set(idx, value)
    },
    async loadSections(): Promise<StoredSectionState[]> {
      return store.sections.map((s) => ({ ...s, status: s.done ? 'done' : 'pending' }))
    },
    async saveSkeleton(meta, sections) {
      store.meta = meta
      store.sections = sections.map((s, position) => ({ ...s, position }))
    },
    async saveSection(position, blocks: Block[]) {
      const section = store.sections[position]
      section.blocks = blocks
      section.done = true
    },
    async finish(result) {
      store.result = result
    },
  }
  return store
}
