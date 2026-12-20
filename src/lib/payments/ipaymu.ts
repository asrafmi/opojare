import 'server-only'
import { createHash, createHmac } from 'node:crypto'
import { z } from 'zod'
import { ipaymuEnv } from '@/lib/env'
import { httpRequest } from '@/lib/http'
import type { PaymentGateway } from './checkout'

const TIMEOUT_MS = 15_000

const WIB_OFFSET_MS = 7 * 3_600_000

/** `YYYYMMDDHHmmss`. Zona yang diharapkan iPaymu belum dipastikan, sementara WIB (docs/payment-ipaymu.md S7). */
export function ipaymuTimestamp(date: Date): string {
  return new Date(date.getTime() + WIB_OFFSET_MS).toISOString().replace(/\D/g, '').slice(0, 14)
}

/** `body` harus string yang sama persis dengan yang dikirim, karena hashnya ikut ditandatangani. */
export function signPost({ va, apiKey, body }: { va: string; apiKey: string; body: string }): string {
  const bodyHash = createHash('sha256').update(body).digest('hex')
  return createHmac('sha256', apiKey).update(`POST:${va}:${bodyHash}:${apiKey}`).digest('hex')
}

/** `X-Signature` callback: tipe dinormalkan, kunci diurutkan, "/" di-escape, kunci HMAC = nomor VA. */
export function signCallback(payload: Record<string, unknown>, va: string): string {
  const data: Record<string, unknown> = { additional_info: [], ...payload }
  delete data.signature
  for (const key of ['trx_id', 'status_code', 'transaction_status_code', 'paid_off']) {
    if (key in data) data[key] = Number(data[key])
  }
  if ('is_escrow' in data) data.is_escrow = [true, '1', 'true'].includes(data.is_escrow as boolean | string)
  const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => (a < b ? -1 : 1)))
  return createHmac('sha256', va)
    .update(JSON.stringify(sorted).replaceAll('/', String.raw`\/`))
    .digest('hex')
}

export class GatewayError extends Error {
  // Sengaja tanpa isi respons: respons iPaymu bisa memuat data pembeli.
  constructor(operation: string, status: number) {
    super(`iPaymu gagal pada ${operation} (HTTP ${status})`)
    this.name = 'GatewayError'
  }
}

const paymentResponse = z.object({ Data: z.object({ SessionID: z.string().min(1), Url: z.url() }) })

const transactionResponse = z.object({
  Data: z.object({
    TransactionId: z.coerce.string(),
    SessionId: z.string(),
    ReferenceId: z.string().nullable(),
    SubTotal: z.coerce.number(),
    Fee: z.coerce.number(),
    Status: z.coerce.number(),
    PaidStatus: z.string(),
    PaymentMethod: z.string().nullish(),
  }),
})

function post(path: string, payload: object) {
  const { baseUrl, va, apiKey } = ipaymuEnv()
  const body = JSON.stringify(payload)
  return httpRequest({
    url: `${baseUrl}${path}`,
    method: 'POST',
    headers: { va, signature: signPost({ va, apiKey, body }), timestamp: ipaymuTimestamp(new Date()) },
    body,
    timeoutMs: TIMEOUT_MS,
  })
}

export const ipaymuGateway: PaymentGateway = {
  async createPayment(input) {
    const res = await post('/payment', {
      product: [input.productName],
      qty: ['1'],
      price: [String(input.amount)],
      referenceId: input.ref,
      returnUrl: input.returnUrl,
      cancelUrl: input.returnUrl,
      notifyUrl: input.notifyUrl,
      expired: input.expiryHours,
      feeDirection: 'MERCHANT',
      ...(input.paymentMethod && { paymentMethod: input.paymentMethod }),
    })
    const parsed = paymentResponse.safeParse(res.body)
    if (!res.ok || !parsed.success) throw new GatewayError('createPayment', res.status)
    return { sessionId: parsed.data.Data.SessionID, url: parsed.data.Data.Url }
  },

  async checkTransaction(transactionId) {
    const res = await post('/transaction', { transactionId })
    // Cuma jawaban "tidak ada" yang boleh menolak callback. Galat lain dilempar supaya iPaymu mengulang.
    const message = (res.body as { Message?: unknown } | null)?.Message
    if (res.status === 400 && message === 'transaction not found') return null
    const parsed = transactionResponse.safeParse(res.body)
    if (!res.ok || !parsed.success) throw new GatewayError('checkTransaction', res.status)
    const data = parsed.data.Data
    return {
      transactionId: data.TransactionId,
      sessionId: data.SessionId,
      referenceId: data.ReferenceId,
      subTotal: data.SubTotal,
      fee: data.Fee,
      status: data.Status,
      paidStatus: data.PaidStatus,
      channel: data.PaymentMethod ?? null,
    }
  },
}
