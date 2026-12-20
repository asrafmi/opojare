import { fail, ok } from '@/lib/api'
import { log } from '@/lib/log'
import { parseCallback } from '@/lib/payments/callback'
import { confirmPayment } from '@/lib/payments/checkout'
import { ipaymuGateway } from '@/lib/payments/ipaymu'
import { orderStore } from '@/lib/supabase/orders'

const MAX_BODY_CHARS = 20_000

// Sengaja tetap jalan walau PAYMENT_ENABLED dimatikan: uang yang sudah dibayar harus tetap diproses.
export async function POST(request: Request) {
  const body = await request.text()
  const callback =
    body.length <= MAX_BODY_CHARS ? await parseCallback(body, request.headers.get('content-type') ?? '') : null
  if (!callback) return fail('bad_request', 'Datanya ngga bisa dibacaaa.', 400)

  try {
    const outcome = await confirmPayment(callback, { gateway: ipaymuGateway, store: orderStore })
    const needsAttention = outcome === 'orphan' || outcome === 'mismatch' || outcome === 'refunded'
    log[needsAttention ? 'warn' : 'info']('payment.callback', { ref: callback.ref, outcome })
    // 200 juga buat callback yang ditolak, supaya ngga diulang terus.
    return ok({ received: true })
  } catch (error) {
    log.error('payment.callback_failed', { ref: callback.ref, error: (error as Error).message })
    return fail('retry_later', 'Lagi ada gangguannn.', 500)
  }
}
