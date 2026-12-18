import { describe, expect, it } from 'vitest'
import { parseChatText } from '@/lib/parser/parse-chat'
import { computeStats } from '@/lib/stats/compute-stats'
import { buildFillerBlocks, pickFillerPool, sentencesOf } from './filler'
import { buildValidationContext, validateBlocks } from './validate'
import type { RawBlock } from './types'

const RAW = [
  '01/03/25, 09.00 - Ani: Pagi semua, rapat dimulai sebentar lagi ya',
  '01/03/25, 09.02 - Budi: noted bos',
  '01/03/25, 09.10 - Ani: Tolong siapkan laporan klien untuk besok pagi',
  '01/03/25, 09.20 - Budi: Besok aku transfer uang cicilan ya',
  '02/03/25, 09.20 - Budi: kopi dulu yuk sambil bahas laporan klien',
].join('\n')

const parsed = parseChatText(RAW)
const stats = computeStats(parsed.messages, Date.UTC(2025, 2, 5))
const ctx = buildValidationContext(stats, parsed.messages, 'mas-topik')

describe('validateBlocks: angka', () => {
  it('membuang kalimat dengan angka yang tidak ada di statistik', () => {
    const raw: RawBlock[] = [{ type: 'p', text: 'Kalian mengirim 5 pesan. Angka ini dikarang 9999 kali oleh gua.' }]
    const { blocks, report } = validateBlocks(raw, ctx)
    expect(blocks).toEqual([{ type: 'p', text: 'Kalian mengirim 5 pesan.' }])
    expect(report.droppedSentences).toBe(1)
  })

  it('mengizinkan tanggal dan jam di teks', () => {
    const raw: RawBlock[] = [{ type: 'p', text: 'Semuanya bermula pada 1 Maret 2025 pukul 09.00 di grup ini.' }]
    expect(validateBlocks(raw, ctx).blocks).toHaveLength(1)
  })
})

describe('validateBlocks: kutipan', () => {
  it('mengambil teks kutipan dari data asli, bukan dari output model', () => {
    const { blocks } = validateBlocks([{ type: 'quote', msgId: 1 }], ctx)
    expect(blocks[0]).toMatchObject({ type: 'quote', sender: 'Budi', text: 'noted bos' })
  })

  it('membuang kutipan dengan id yang tidak ada atau bukan teks', () => {
    const { blocks, report } = validateBlocks([{ type: 'quote', msgId: 99 }], ctx)
    expect(blocks).toHaveLength(0)
    expect(report.droppedQuotes).toBe(1)
  })

  it('membuang kalimat dengan kutipan inline yang tidak ada di chat', () => {
    const raw: RawBlock[] = [
      {
        type: 'p',
        text: 'Budi bilang “kopi dulu yuk sambil bahas laporan klien” dengan santai. Lalu dia bilang “gua resign sekarang juga ya bos”.',
      },
    ]
    const { blocks } = validateBlocks(raw, ctx)
    expect(blocks[0]).toMatchObject({ type: 'p' })
    expect((blocks[0] as { text: string }).text).not.toContain('resign')
  })

  it('membatasi catatan pinggir dan membuang catatan di kutipan sensitif', () => {
    const raw: RawBlock[] = [
      { type: 'quote', msgId: 3, note: 'katanya.' },
      { type: 'quote', msgId: 4, note: 'katanya.' },
    ]
    const { blocks } = validateBlocks(raw, ctx)
    expect(blocks[0]).not.toHaveProperty('note')
    expect(blocks[1]).toHaveProperty('note')
  })
})

describe('validateBlocks: aturan persona', () => {
  it('Mbak Gendis tidak boleh memberi nilai huruf', () => {
    const gendis = buildValidationContext(stats, parsed.messages, 'mbak-gendis')
    const raw: RawBlock[] = [
      { type: 'h3', text: 'Budi: Sang Pendengar', grade: 'B+' },
      { type: 'p', text: 'Hubungan ini layak mendapat nilai D+. Tapi ada hal hangat di sini.' },
    ]
    const { blocks } = validateBlocks(raw, gendis)
    expect(blocks[0]).toEqual({ type: 'h3', text: 'Budi: Sang Pendengar' })
    expect(blocks[1]).toEqual({ type: 'p', text: 'Tapi ada hal hangat di sini.' })
  })

  it('menyamarkan nomor HP di output', () => {
    const { blocks } = validateBlocks([{ type: 'p', text: 'Hubungi 0812 3456 7890 sekarang.' }], ctx)
    expect(blocks[0]).toEqual({ type: 'p', text: 'Hubungi [nomor] sekarang.' })
  })
})

describe('buildFillerBlocks', () => {
  const free = sentencesOf([
    {
      type: 'p',
      text: 'Ini kalimat pembuka yang cukup panjang untuk dipakai. Ini kalimat kedua yang juga cukup panjang.',
    },
  ])
  const pool = pickFillerPool(parsed.messages)

  it('tidak memuat potongan chat sensitif dan tidak memakai teks asli bagian terkunci', () => {
    const real = [
      { type: 'p' as const, text: 'RAHASIA BAGIAN TERKUNCI yang tidak boleh bocor ke browser sama sekali.' },
    ]
    const filler = buildFillerBlocks(real, free, pool, 'seed')
    expect(JSON.stringify(filler)).not.toContain('RAHASIA')
    expect(pool.some((q) => /transfer|cicilan/i.test(q.text))).toBe(false)
  })

  it('stabil untuk seed yang sama', () => {
    const real = [{ type: 'p' as const, text: 'a b c d e f g h i j k l m n o p' }]
    expect(buildFillerBlocks(real, free, pool, 'x')).toEqual(buildFillerBlocks(real, free, pool, 'x'))
  })
})
