import { describe, expect, it } from 'vitest'
import { priceFor } from './pricing'

const tiers = { standard: 29_000, large: 59_000, largeFromMessages: 10_001 }

describe('priceFor', () => {
  it('memakai harga standar sampai 10.000 pesan', () => {
    expect(priceFor(30, tiers)).toBe(29_000)
    expect(priceFor(10_000, tiers)).toBe(29_000)
  })

  it('memakai harga besar mulai 10.001 pesan, tanpa batas atas', () => {
    expect(priceFor(10_001, tiers)).toBe(59_000)
    expect(priceFor(60_000, tiers)).toBe(59_000)
  })
})
