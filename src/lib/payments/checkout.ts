import 'server-only'
import { randomBytes } from 'node:crypto'
import type { OrderRow, ReportRow } from '@/lib/supabase/rows'
import { priceFor, type PriceTiers } from './pricing'

/** Order tanpa link bayar yang lebih muda dari ini dianggap masih dibuat oleh request lain. */
const CREATING_GRACE_MS = 60_000

export interface PaymentRequest {
  ref: string
  amount: number
  productName: string
  returnUrl: string
  notifyUrl: string
  expiryHours: number
  paymentMethod: string
}

export interface GatewayTransaction {
  transactionId: string
  sessionId: string
  referenceId: string | null
  subTotal: number
  fee: number
  status: number
  paidStatus: string
  channel: string | null
}

export interface PaymentGateway {
  createPayment(request: PaymentRequest): Promise<{ sessionId: string; url: string }>
  /** `null` kalau transaksinya ngga ada. */
  checkTransaction(transactionId: string): Promise<GatewayTransaction | null>
}

export interface OrderStore {
  findByRef(ref: string): Promise<OrderRow | null>
  findPending(reportId: string): Promise<OrderRow | null>
  /** `null` kalau laporan ini sudah punya order pending. */
  insertPending(order: { ref: string; reportId: string; amount: number; expiresAt: Date }): Promise<OrderRow | null>
  attachPayment(orderId: string, payment: { sessionId: string; url: string }): Promise<void>
  /** Cuma berlaku buat order yang masih pending. */
  close(orderId: string, status: 'expired' | 'failed'): Promise<void>
  markPaid(
    orderId: string,
    payment: { transactionId: string; channel: string | null; fee: number },
  ): Promise<'paid' | 'orphan' | 'already'>
}

export interface CheckoutDeps {
  gateway: PaymentGateway
  store: OrderStore
  prices: PriceTiers
  appBaseUrl: string
  expiryHours: number
  paymentMethod: string
  now?: () => Date
}

export type CheckoutResult = { kind: 'redirect'; url: string } | { kind: 'not_ready' | 'already_unlocked' | 'busy' }

type PayableReport = Pick<ReportRow, 'id' | 'status' | 'unlocked' | 'message_count' | 'created_at'>

function productName(createdAt: string): string {
  const date = new Date(createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
  // Tanpa nama chat, peserta, atau persona: teks ini tersimpan di pihak payment gateway.
  return `Rapor Opo Jare Liyane, ${date}`
}

export async function startCheckout(report: PayableReport, deps: CheckoutDeps): Promise<CheckoutResult> {
  if (report.status !== 'done') return { kind: 'not_ready' }
  if (report.unlocked) return { kind: 'already_unlocked' }
  const now = deps.now?.() ?? new Date()

  const pending = await deps.store.findPending(report.id)
  if (pending) {
    const isAlive = new Date(pending.expires_at) > now
    if (isAlive && pending.payment_url) return { kind: 'redirect', url: pending.payment_url }
    if (isAlive && now.getTime() - new Date(pending.created_at).getTime() < CREATING_GRACE_MS) return { kind: 'busy' }
    await deps.store.close(pending.id, 'expired')
  }

  // `ref` yang dikirim ke iPaymu sengaja acak, bukan id publik laporan: id itu kunci ke laporannya.
  const order = await deps.store.insertPending({
    ref: randomBytes(18).toString('base64url'),
    reportId: report.id,
    amount: priceFor(report.message_count, deps.prices),
    expiresAt: new Date(now.getTime() + deps.expiryHours * 3_600_000),
  })
  if (!order) return { kind: 'busy' }

  try {
    const payment = await deps.gateway.createPayment({
      ref: order.ref,
      amount: order.amount,
      productName: productName(report.created_at),
      returnUrl: `${deps.appBaseUrl}/bayar/kembali`,
      notifyUrl: `${deps.appBaseUrl}/api/payments/ipaymu/notify`,
      expiryHours: deps.expiryHours,
      paymentMethod: deps.paymentMethod,
    })
    await deps.store.attachPayment(order.id, payment)
    return { kind: 'redirect', url: payment.url }
  } catch (error) {
    await deps.store.close(order.id, 'failed')
    throw error
  }
}

export type TransactionState = 'paid' | 'pending' | 'expired' | 'failed' | 'refunded'

/** Kode status iPaymu. Escrow (7) dihitung lunas karena pembelinya sudah membayar. */
export function transactionState({ status, paidStatus }: { status: number; paidStatus: string }): TransactionState {
  if ([1, 6, 7].includes(status)) return paidStatus === 'paid' ? 'paid' : 'pending'
  if (status === -2) return 'expired'
  if (status === 3) return 'refunded'
  if ([2, 4, 5].includes(status)) return 'failed'
  return 'pending'
}

export type ConfirmOutcome =
  TransactionState | 'orphan' | 'already_paid' | 'unknown_order' | 'unknown_transaction' | 'mismatch'

/**
 * Callback cuma pemicu: isinya ngga dipercaya. Status, nominal, dan pemilik transaksi
 * diambil ulang dari iPaymu dengan API key kita.
 */
export async function confirmPayment(
  { ref, transactionId }: { ref: string; transactionId: string },
  { gateway, store }: Pick<CheckoutDeps, 'gateway' | 'store'>,
): Promise<ConfirmOutcome> {
  const order = await store.findByRef(ref)
  if (!order) return 'unknown_order'
  if (order.status === 'paid') return 'already_paid'

  const trx = await gateway.checkTransaction(transactionId)
  if (!trx) return 'unknown_transaction'
  const isSameOrder =
    trx.transactionId === transactionId &&
    trx.referenceId === order.ref &&
    trx.sessionId === order.provider_session_id &&
    trx.subTotal === order.amount
  if (!isSameOrder) return 'mismatch'

  const state = transactionState(trx)
  if (state === 'expired' || state === 'failed') await store.close(order.id, state)
  if (state !== 'paid') return state

  const result = await store.markPaid(order.id, { transactionId, channel: trx.channel, fee: trx.fee })
  return result === 'already' ? 'already_paid' : result
}
