import { fail, isPublicId, ok } from '@/lib/api'
import { checkoutEnv, isPaymentEnabled, priceEnv } from '@/lib/env'
import { log } from '@/lib/log'
import { startCheckout } from '@/lib/payments/checkout'
import { ipaymuGateway } from '@/lib/payments/ipaymu'
import { RETURN_COOKIE, RETURN_PATH } from '@/lib/payments/return-cookie'
import { orderStore } from '@/lib/supabase/orders'
import { getReportByPublicId } from '@/lib/supabase/reports'

type Context = { params: Promise<{ publicId: string }> }

const REFUSAL = {
  not_ready: 'Laporannya belum kelar dibuattt.',
  already_unlocked: 'Rapornya udah kebuka kokk. Coba muat ulang halamannyaaa.',
  busy: 'Halaman bayarnya lagi disiapinn. Coba lagi bentar lagi yaaa.',
}

export async function POST(_request: Request, { params }: Context) {
  if (!isPaymentEnabled()) return fail('unavailable', 'Pembayarannya belum tersedia yaaa.', 403)
  const { publicId } = await params
  if (!isPublicId(publicId)) return fail('not_found', 'Laporannya ngga ketemuuu.', 404)
  const report = await getReportByPublicId(publicId)
  if (!report) return fail('not_found', 'Laporannya ngga ketemu atau udah dihapusss.', 404)

  try {
    const env = checkoutEnv()
    const result = await startCheckout(report, {
      gateway: ipaymuGateway,
      store: orderStore,
      prices: priceEnv(),
      ...env,
    })
    if (result.kind !== 'redirect') return fail(result.kind, REFUSAL[result.kind], 409)

    const response = ok({ url: result.url })
    response.cookies.set(RETURN_COOKIE, publicId, {
      httpOnly: true,
      secure: true,
      // Lax: kuki tetap ikut saat iPaymu mengarahkan pembeli balik.
      sameSite: 'lax',
      path: RETURN_PATH,
      maxAge: env.expiryHours * 3600,
    })
    return response
  } catch (error) {
    log.error('payment.start_failed', { reportId: report.id, error: (error as Error).message })
    return fail('payment_failed', 'Halaman bayarnya belum bisa dibuka nihhh. Coba lagi bentar lagi yaaa.', 502)
  }
}
