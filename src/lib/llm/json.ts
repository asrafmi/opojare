import type { ZodType } from 'zod'

export class LlmJsonError extends Error {}

export class LlmTruncatedError extends Error {}

function extractJsonObject(text: string): string {
  const unfenced = text.replace(/```(?:json)?/gi, '')
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start === -1 || end <= start) throw new LlmJsonError('Tidak ada objek JSON di jawaban model')
  return unfenced.slice(start, end + 1)
}

export function parseLlmJson<T>(text: string, schema: ZodType<T>): T {
  let raw: unknown
  try {
    raw = JSON.parse(extractJsonObject(text))
  } catch (error) {
    if (error instanceof LlmJsonError) throw error
    throw new LlmJsonError('JSON dari model tidak valid')
  }
  const result = schema.safeParse(raw)
  if (!result.success) {
    const issue = result.error.issues[0]
    throw new LlmJsonError(`Bentuk JSON tidak sesuai: ${issue.path.join('.') || 'akar'} ${issue.message}`)
  }
  return result.data
}
