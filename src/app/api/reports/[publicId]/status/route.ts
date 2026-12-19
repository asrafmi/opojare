import { after } from 'next/server'
import { fail, isPublicId, ok } from '@/lib/api'
import { kickQueued } from '@/lib/report/runner'
import { getReportByPublicId } from '@/lib/supabase/reports'

type Context = { params: Promise<{ publicId: string }> }

export async function GET(_request: Request, { params }: Context) {
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporannya ngga ketemuuu.', 404)

  const report = await getReportByPublicId(publicId)
  if (!report) return fail('not_found', 'Laporannya ngga ketemu atau udah dihapusss.', 404)

  if (report.status === 'queued' || report.status === 'processing') after(() => kickQueued())

  return ok({
    status: report.status,
    stage: report.stage,
    progress: report.progress,
    errorCode: report.error_code,
    persona: report.persona,
  })
}
