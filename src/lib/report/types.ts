import { z } from 'zod'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string; grade?: string }
  | { type: 'quote'; id: number; sender: string; text: string; ts: number; note?: string }

export interface StoredSection {
  position: number
  key: string
  title: string | null
  subtitle: string | null
  teaser: string | null
  isFree: boolean
  blocks: Block[]
}

export interface PublicSection {
  position: number
  key: string
  title: string | null
  subtitle: string | null
  teaser: string | null
  locked: boolean
  blocks: Block[]
}

export interface PublicReport {
  publicId: string
  persona: 'mas-topik' | 'mbak-gendis'
  category: string
  title: string | null
  grade: string | null
  chatName: string | null
  me: string
  messageCount: number
  participants: string[]
  freePercent: number
  unlocked: boolean
  canFakeUnlock: boolean
  canPay: boolean
  /** Rupiah, dihitung server dari jumlah pesan. */
  price: number
  expiresAt: string
  sections: PublicSection[]
  nextIdeas: string[]
}

const text = z.string().trim().min(1)

export const skeletonSchema = z.object({
  refused: z.object({ reason: text }).optional(),
  title: text.optional(),
  grade: z.string().trim().max(3).optional(),
  intro: z.array(text).min(1).max(6).optional(),
  sections: z
    .array(
      z.object({
        key: text,
        title: text,
        subtitle: z.string().trim().optional(),
        teaser: text,
      }),
    )
    .max(12)
    .optional(),
  nextIdeas: z.array(text).max(4).optional(),
})
export type Skeleton = z.infer<typeof skeletonSchema>

const rawBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('p'), text }),
  z.object({ type: z.literal('h3'), text, grade: z.string().trim().max(3).optional() }),
  z.object({
    type: z.literal('quote'),
    msgId: z.number().int().nonnegative(),
    note: z.string().trim().max(80).optional(),
  }),
])
export const sectionBodySchema = z.object({ blocks: z.array(rawBlockSchema).min(1).max(80) })
export type RawBlock = z.infer<typeof rawBlockSchema>

export const notesSchema = z.object({
  summary: text,
  people: z
    .array(z.object({ name: text, observations: z.array(text).max(8) }))
    .max(30)
    .default([]),
  events: z
    .array(z.object({ title: text, detail: text, ids: z.array(z.number().int()).max(6).default([]) }))
    .max(12)
    .default([]),
  runningJokes: z
    .array(z.object({ term: text, meaning: z.string().default('') }))
    .max(10)
    .default([]),
  quotes: z
    .array(z.object({ id: z.number().int(), why: z.string().default('') }))
    .max(25)
    .default([]),
})
export type ChunkNotes = z.infer<typeof notesSchema>
