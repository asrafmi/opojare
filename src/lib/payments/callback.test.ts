import { describe, expect, it } from 'vitest'
import { parseCallback } from './callback'

const expected = { ref: 'ref-1', transactionId: '261228' }

describe('parseCallback', () => {
  it('membaca body form, JSON, dan multipart', async () => {
    const form = 'trx_id=261228&reference_id=ref-1&status=berhasil&buyer_name=Pembeli'
    expect(await parseCallback(form, 'application/x-www-form-urlencoded')).toEqual(expected)
    expect(await parseCallback('{"trx_id":261228,"reference_id":"ref-1"}', 'application/json')).toEqual(expected)
    const multipart = ['--x', 'Content-Disposition: form-data; name="trx_id"', '', '261228', '--x']
      .concat(['Content-Disposition: form-data; name="reference_id"', '', 'ref-1', '--x--', ''])
      .join('\r\n')
    expect(await parseCallback(multipart, 'multipart/form-data; boundary=x')).toEqual(expected)
  })

  it('menolak body yang rusak atau kurang field', async () => {
    expect(await parseCallback('{', 'application/json')).toBeNull()
    expect(await parseCallback('trx_id=261228', '')).toBeNull()
    expect(await parseCallback('reference_id=ref-1&trx_id=abc', '')).toBeNull()
    expect(await parseCallback(`reference_id=${'a'.repeat(65)}&trx_id=1`, '')).toBeNull()
  })
})
