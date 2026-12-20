import 'server-only'
import type { OrderStore } from '@/lib/payments/checkout'
import { assertNoError, getSupabaseAdmin } from './admin'
import type { OrderRow } from './rows'

const db = () => getSupabaseAdmin()
const UNIQUE_VIOLATION = '23505'

export const orderStore: OrderStore = {
  async findByRef(ref) {
    const { data, error } = await db().from('orders').select('*').eq('ref', ref).maybeSingle()
    assertNoError('orders.findByRef', error)
    return data as OrderRow | null
  },

  async findPending(reportId) {
    const { data, error } = await db()
      .from('orders')
      .select('*')
      .eq('report_id', reportId)
      .eq('status', 'pending')
      .maybeSingle()
    assertNoError('orders.findPending', error)
    return data as OrderRow | null
  },

  async insertPending({ ref, reportId, amount, expiresAt }) {
    const { data, error } = await db()
      .from('orders')
      .insert({ ref, report_id: reportId, amount, expires_at: expiresAt.toISOString() })
      .select('*')
      .single()
    if (error?.code === UNIQUE_VIOLATION) return null
    assertNoError('orders.insertPending', error)
    return data as OrderRow
  },

  async attachPayment(orderId, { sessionId, url }) {
    const { error } = await db()
      .from('orders')
      .update({ provider_session_id: sessionId, payment_url: url })
      .eq('id', orderId)
    assertNoError('orders.attachPayment', error)
  },

  async close(orderId, status) {
    const { error } = await db().from('orders').update({ status }).eq('id', orderId).eq('status', 'pending')
    assertNoError('orders.close', error)
  },

  async markPaid(orderId, { transactionId, channel, fee }) {
    const { data, error } = await db().rpc('mark_order_paid', {
      p_order_id: orderId,
      p_transaction_id: transactionId,
      p_channel: channel,
      p_fee: fee,
    })
    assertNoError('orders.markPaid', error)
    return data as 'paid' | 'orphan' | 'already'
  },
}
