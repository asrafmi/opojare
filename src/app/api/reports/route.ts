import { after } from 'next/server'
import { fail, ok } from '@/lib/api'
import { limitsEnv } from '@/lib/env'
import { log } from '@/lib/log'
import { DbError } from '@/lib/supabase/admin'
import { createReportFromPayload, PayloadError } from '@/lib/report/create-report'
import { kickQueued } from '@/lib/report/runner'
import { createReportSchema } from '@/lib/types/payload'

export async function POST(request: Request) {
  const { maxBodyBytes } = limitsEnv()
  const declared = Number(request.headers.get('content-length') ?? 0)
  if (declared > maxBodyBytes) return fail('too_large', 'File chatnya kegedean buat diprosesss.', 413)

  const text = await request.text()
  if (text.length > maxBodyBytes) return fail('too_large', 'File chatnya kegedean buat diprosesss.', 413)

  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return fail('bad_json', 'Data yang dikirim ngga bisa dibacaaa.', 400)
  }
  const parsed = createReportSchema.safeParse(json)
  if (!parsed.success) return fail('invalid', 'Data yang dikirim belum lengkap atau formatnya salahhh.', 400)

  try {
    const { publicId } = await createReportFromPayload(parsed.data)
    after(() => kickQueued())
    return ok({ publicId }, 201)
  } catch (error) {
    if (error instanceof PayloadError) return fail(error.code, error.message, 400)
    log.error('report.create_failed', {
      reason: error instanceof Error ? error.name : 'unknown',
      detail: error instanceof DbError ? error.message.slice(0, 300) : undefined,
    })
    return fail('server_error', 'Ada masalah di server nihhh. Coba lagi bentar lagi yaaa.', 500)
  }
}
