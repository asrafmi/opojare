import { fail, isPublicId, ok } from '@/lib/api'
import { toPublicReport } from '@/lib/report/public-report'
import { deleteReport, getReportByPublicId, listSections } from '@/lib/supabase/reports'

type Context = { params: Promise<{ publicId: string }> }

export async function GET(_request: Request, { params }: Context) {
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporan tidak ditemukan.', 404)

  const report = await getReportByPublicId(publicId)
  if (!report) return fail('not_found', 'Laporan tidak ditemukan atau sudah dihapus.', 404)
  if (report.status !== 'done') return fail('not_ready', 'Laporan belum selesai dibuat.', 409)

  return ok(toPublicReport(report, await listSections(report.id)))
}

export async function DELETE(_request: Request, { params }: Context) {
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporan tidak ditemukan.', 404)
  const deleted = await deleteReport(publicId)
  return deleted ? ok({ deleted: true }) : fail('not_found', 'Laporan tidak ditemukan atau sudah dihapus.', 404)
}
