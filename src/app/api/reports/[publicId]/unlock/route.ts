import { fail, isPublicId, ok } from '@/lib/api'
import { canFakeUnlock } from '@/lib/env'
import { setUnlocked } from '@/lib/supabase/reports'

type Context = { params: Promise<{ publicId: string }> }

// Prototype Fase 0: membuka tanpa bayar. Dimatikan kecuali ALLOW_FAKE_UNLOCK=true.
export async function POST(_request: Request, { params }: Context) {
  if (!canFakeUnlock()) return fail('unavailable', 'Pembayaran belum tersedia.', 403)
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporan tidak ditemukan.', 404)
  const unlocked = await setUnlocked(publicId)
  return unlocked ? ok({ unlocked: true }) : fail('not_found', 'Laporan tidak ditemukan.', 404)
}
