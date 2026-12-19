import { describe, expect, it } from 'vitest'
import { ipaymuTimestamp, signCallback, signPost } from './ipaymu'

const request = { va: '1179000899', apiKey: 'kunci-contoh', body: '{"transactionId":"4719"}' }

describe('signPost', () => {
  // Nilai acuan dihitung terpisah dengan openssl. Diterima iPaymu atau tidaknya baru terbukti di sandbox.
  it('mengikuti rumus POST:va:sha256(body):apiKey dengan HMAC SHA256', () => {
    expect(signPost(request)).toBe('e81ea4f00a99d5e83b7a377fd7a1158e30fec828b96533ace156fa5f338752ec')
  })

  it('berubah kalau body berubah', () => {
    expect(signPost({ ...request, body: '{"transactionId":"4720"}' })).not.toBe(signPost(request))
  })
})

describe('ipaymuTimestamp', () => {
  it('menulis 14 digit dalam WIB, termasuk saat ganti hari', () => {
    expect(ipaymuTimestamp(new Date('2026-12-19T20:05:09.123Z'))).toBe('20261220030509')
  })
})

describe('signCallback', () => {
  const va = '1179000899'
  // Callback form mengirim semua nilai sebagai teks dan urutannya bebas.
  const form = { url: 'https://a.test/x', trx_id: '7', status_code: '1', is_escrow: '0' }

  it('menormalkan tipe, mengurutkan kunci, dan meng escape garis miring', () => {
    expect(signCallback(form, va)).toBe('edbc8f7537d9b45e25e1f06b84a59411910808d36da9cff5366beaff6bd1ac54')
  })

  it('mengabaikan field signature', () => {
    expect(signCallback({ ...form, signature: 'apa aja' }, va)).toBe(signCallback(form, va))
  })
})
