import { fail, isPublicId, ok } from '@/lib/api'
import { toPublicReport } from '@/lib/report/public-report'
import { deleteReport, getReportByPublicId, listSections } from '@/lib/supabase/reports'

type Context = { params: Promise<{ publicId: string }> }

export async function GET(_request: Request, { params }: Context) {
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporannya ngga ketemuuu.', 404)

  const report = await getReportByPublicId(publicId)
  if (!report) return fail('not_found', 'Laporannya ngga ketemu atau udah dihapusss.', 404)
  if (report.status !== 'done') return fail('not_ready', 'Laporannya belum kelar dibuattt.', 409)

  return ok(toPublicReport(report, await listSections(report.id)))
}

export async function DELETE(_request: Request, { params }: Context) {
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporannya ngga ketemuuu.', 404)
  const deleted = await deleteReport(publicId)
  return deleted ? ok({ deleted: true }) : fail('not_found', 'Laporannya ngga ketemu atau udah dihapusss.', 404)
}
