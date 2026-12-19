import 'server-only'
import { createHash, createHmac } from 'node:crypto'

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
