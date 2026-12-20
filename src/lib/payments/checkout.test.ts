import { describe, expect, it, vi } from 'vitest'
import type { OrderRow } from '@/lib/supabase/rows'
import {
  confirmPayment,
  startCheckout,
  transactionState,
  type CheckoutDeps,
  type GatewayTransaction,
  type OrderStore,
} from './checkout'

const NOW = new Date('2026-12-19T10:00:00Z')

const report = {
  id: 'r1',
  status: 'done' as const,
  unlocked: false,
  message_count: 1074,
  created_at: '2026-12-19T09:00:00Z',
}

const order = (patch: Partial<OrderRow> = {}): OrderRow => ({
  id: 'o1',
  ref: 'ref-1',
  report_id: 'r1',
  status: 'pending',
  amount: 29_000,
  provider_session_id: 'sesi-1',
  provider_transaction_id: null,
  payment_url: 'https://bayar.test/sesi-1',
  channel: null,
  fee: null,
  paid_at: null,
  expires_at: '2026-12-20T10:00:00Z',
  created_at: '2026-12-19T09:30:00Z',
  updated_at: '2026-12-19T09:30:00Z',
  ...patch,
})

const trx = (patch: Partial<GatewayTransaction> = {}): GatewayTransaction => ({
  transactionId: '100',
  sessionId: 'sesi-1',
  referenceId: 'ref-1',
  subTotal: 29_000,
  fee: 145,
  status: 1,
  paidStatus: 'paid',
  channel: 'QRIS',
  ...patch,
})

function setup({ existing, transaction }: { existing?: OrderRow; transaction?: GatewayTransaction | null } = {}) {
  const store = {
    findByRef: vi.fn<OrderStore['findByRef']>(async (ref) => (existing?.ref === ref ? existing : null)),
    findPending: vi.fn<OrderStore['findPending']>(async () => (existing?.status === 'pending' ? existing : null)),
    insertPending: vi.fn<OrderStore['insertPending']>(async (o) =>
      order({ id: 'baru', ref: o.ref, amount: o.amount, payment_url: null }),
    ),
    attachPayment: vi.fn<OrderStore['attachPayment']>(async () => {}),
    close: vi.fn<OrderStore['close']>(async () => {}),
    markPaid: vi.fn<OrderStore['markPaid']>(async () => 'paid'),
  }
  const gateway = {
    createPayment: vi.fn(async () => ({ sessionId: 'sesi-2', url: 'https://bayar.test/sesi-2' })),
    checkTransaction: vi.fn(async () => (transaction === undefined ? trx() : transaction)),
  }
  const deps: CheckoutDeps = {
    store,
    gateway,
    prices: { standard: 29_000, large: 59_000, largeFromMessages: 10_001 },
    appBaseUrl: 'https://app.test',
    expiryHours: 24,
    paymentMethod: 'qris',
    now: () => NOW,
  }
  return { deps, store, gateway }
}

const callback = { ref: 'ref-1', transactionId: '100' }

describe('startCheckout', () => {
  it('membuat order dengan harga dari server dan tanpa id laporan yang bocor ke gateway', async () => {
    const { deps, store, gateway } = setup()
    expect(await startCheckout(report, deps)).toEqual({ kind: 'redirect', url: 'https://bayar.test/sesi-2' })
    expect(store.insertPending.mock.calls[0][0]).toMatchObject({ reportId: 'r1', amount: 29_000 })
    expect(gateway.createPayment).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 29_000,
        productName: 'Rapor Opo Jare Liyane, 19 Des 2026',
        returnUrl: 'https://app.test/bayar/kembali',
        notifyUrl: 'https://app.test/api/payments/ipaymu/notify',
      }),
    )
    expect(JSON.stringify(gateway.createPayment.mock.calls)).not.toContain('r1')
  })

  it('memakai lagi link bayar yang masih hidup', async () => {
    const { deps, gateway } = setup({ existing: order() })
    expect(await startCheckout(report, deps)).toEqual({ kind: 'redirect', url: 'https://bayar.test/sesi-1' })
    expect(gateway.createPayment).not.toHaveBeenCalled()
  })

  it('menutup order yang lewat waktu lalu membuat yang baru', async () => {
    const { deps, store } = setup({ existing: order({ expires_at: '2026-12-19T09:59:00Z' }) })
    expect((await startCheckout(report, deps)).kind).toBe('redirect')
    expect(store.close).toHaveBeenCalledWith('o1', 'expired')
  })

  it('menunggu kalau request lain lagi membuat link', async () => {
    const creating = order({ payment_url: null, created_at: '2026-12-19T09:59:30Z' })
    expect(await startCheckout(report, setup({ existing: creating }).deps)).toEqual({ kind: 'busy' })
    const { deps, store } = setup()
    store.insertPending.mockResolvedValueOnce(null)
    expect(await startCheckout(report, deps)).toEqual({ kind: 'busy' })
  })

  it('menandai order gagal kalau gateway menolak', async () => {
    const { deps, store, gateway } = setup()
    gateway.createPayment.mockRejectedValueOnce(new Error('tolak'))
    await expect(startCheckout(report, deps)).rejects.toThrow('tolak')
    expect(store.close).toHaveBeenCalledWith('baru', 'failed')
  })

  it('menolak laporan yang belum jadi atau sudah terbuka', async () => {
    const { deps } = setup()
    expect(await startCheckout({ ...report, status: 'processing' }, deps)).toEqual({ kind: 'not_ready' })
    expect(await startCheckout({ ...report, unlocked: true }, deps)).toEqual({ kind: 'already_unlocked' })
  })
})

describe('transactionState', () => {
  it.each([
    [0, 'unpaid', 'pending'],
    [1, 'paid', 'paid'],
    [6, 'paid', 'paid'],
    [7, 'paid', 'paid'],
    [1, 'unpaid', 'pending'],
    [-2, 'unpaid', 'expired'],
    [2, 'unpaid', 'failed'],
    [4, 'unpaid', 'failed'],
    [5, 'unpaid', 'failed'],
    [3, 'paid', 'refunded'],
    [99, 'paid', 'pending'],
  ])('status %i (%s) dibaca %s', (status, paidStatus, expected) => {
    expect(transactionState({ status, paidStatus })).toBe(expected)
  })
})

describe('confirmPayment', () => {
  it('membuka laporan setelah iPaymu sendiri bilang lunas', async () => {
    const { deps, store } = setup({ existing: order() })
    expect(await confirmPayment(callback, deps)).toBe('paid')
    expect(store.markPaid).toHaveBeenCalledWith('o1', { transactionId: '100', channel: 'QRIS', fee: 145 })
  })

  it.each([
    ['nominalnya beda', { subTotal: 1_000 }],
    ['milik order lain', { referenceId: 'ref-lain' }],
    ['sesinya beda', { sessionId: 'sesi-lain' }],
    ['nomor transaksinya beda', { transactionId: '999' }],
  ])('menolak transaksi yang %s', async (_, patch) => {
    const { deps, store } = setup({ existing: order(), transaction: trx(patch) })
    expect(await confirmPayment(callback, deps)).toBe('mismatch')
    expect(store.markPaid).not.toHaveBeenCalled()
  })

  it('menolak callback palsu dengan transaksi yang ngga ada', async () => {
    const { deps, store } = setup({ existing: order(), transaction: null })
    expect(await confirmPayment(callback, deps)).toBe('unknown_transaction')
    expect(store.markPaid).not.toHaveBeenCalled()
  })

  it('ngga membuka apa pun kalau belum dibayar', async () => {
    const { deps, store } = setup({ existing: order(), transaction: trx({ status: 0, paidStatus: 'unpaid' }) })
    expect(await confirmPayment(callback, deps)).toBe('pending')
    expect(store.markPaid).not.toHaveBeenCalled()
    expect(store.close).not.toHaveBeenCalled()
  })

  it('menutup order yang kedaluwarsa', async () => {
    const { deps, store } = setup({ existing: order(), transaction: trx({ status: -2, paidStatus: 'unpaid' }) })
    expect(await confirmPayment(callback, deps)).toBe('expired')
    expect(store.close).toHaveBeenCalledWith('o1', 'expired')
  })

  it('tetap menerima pembayaran yang masuk setelah order ditutup', async () => {
    const { deps } = setup({ existing: order({ status: 'expired' }) })
    expect(await confirmPayment(callback, deps)).toBe('paid')
  })

  it('mengabaikan callback ulang dan order yang ngga dikenal', async () => {
    const paid = setup({ existing: order({ status: 'paid' }) })
    expect(await confirmPayment(callback, paid.deps)).toBe('already_paid')
    expect(paid.gateway.checkTransaction).not.toHaveBeenCalled()
    expect(await confirmPayment({ ref: 'ngawur', transactionId: '1' }, setup().deps)).toBe('unknown_order')
  })

  it('melaporkan uang masuk untuk laporan yang sudah dihapus', async () => {
    const { deps, store } = setup({ existing: order({ report_id: null }) })
    store.markPaid.mockResolvedValueOnce('orphan')
    expect(await confirmPayment(callback, deps)).toBe('orphan')
  })
})
