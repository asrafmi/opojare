import { z } from 'zod'

const MAX_TEXT_CHARS = 8000
const MAX_NAME_CHARS = 80

const wireMessage = z.union([
  z.tuple([
    z.number().int(),
    z.number().int().nonnegative(),
    z.enum(['text', 'media', 'deleted']),
    z.string().max(MAX_TEXT_CHARS),
  ]),
  z.tuple([
    z.number().int(),
    z.number().int().nonnegative(),
    z.enum(['text', 'media', 'deleted']),
    z.string().max(MAX_TEXT_CHARS),
    z.enum(['sticker', 'image', 'audio', 'video', 'other']),
  ]),
])

export const createReportSchema = z.object({
  category: z.enum(['romantis', 'grup-teman', 'sahabat', 'keluarga', 'kerja', 'lainnya']),
  persona: z.enum(['mas-topik', 'mbak-gendis']),
  language: z.enum(['id', 'en']),
  ageConfirmed: z.boolean(),
  chatName: z.string().trim().max(120).nullable(),
  me: z.string().trim().min(1).max(MAX_NAME_CHARS),
  participants: z.array(z.string().trim().min(1).max(MAX_NAME_CHARS)).min(2).max(200),
  messages: z.array(wireMessage).min(1),
})
