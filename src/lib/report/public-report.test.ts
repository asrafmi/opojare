import { describe, expect, it } from 'vitest'
import type { ReportRow, SectionRow } from '@/lib/supabase/rows'
import { toPublicReport } from './public-report'

const report = {
  public_id: 'x'.repeat(32),
  persona: 'mas-topik',
  category: 'kerja',
  title: 'Judul',
  grade: 'C-',
  chat_name: 'Grup',
  me: 'Dimas',
  message_count: 100,
  participants: ['Dimas', 'Rina'],
  unlocked: false,
  expires_at: new Date().toISOString(),
  next_ideas: [],
  filler_pool: [{ sender: 'Rina', text: 'ayo makan siang bareng hari ini', ts: 0 }],
} as unknown as ReportRow

const section = (position: number, isFree: boolean, text: string): SectionRow => ({
  report_id: 'r',
  position,
  key: `k${position}`,
  title: `Bagian ${position}`,
  subtitle: null,
  teaser: 'cuplikan',
  is_free: isFree,
  status: 'done',
  blocks: [
    { type: 'h3', text: 'Dimas: Julukan', grade: 'B+' },
    { type: 'p', text },
    { type: 'quote', id: 5, sender: 'Rina', text: `kutipan ${text}`, ts: 0 },
  ],
})

const sections = [
  section(0, true, 'Ini kalimat pembuka yang terbuka untuk semua pembaca laporan.'),
  section(1, false, 'RAHASIA terkunci yang tidak boleh sampai ke browser pembaca.'),
]

describe('toPublicReport', () => {
  it('mengganti bagian terkunci dengan pengisi dan tidak membocorkan teks asli atau nilai', () => {
    const result = toPublicReport(report, sections)
    const locked = JSON.stringify(result.sections[1])
    expect(result.sections[1].locked).toBe(true)
    expect(JSON.stringify(result)).not.toContain('RAHASIA')
    expect(locked).not.toContain('B+')
    expect(locked).toContain('Dimas: Julukan')
  })

  it('menentukan harga di server dari jumlah pesan', () => {
    expect(toPublicReport(report, sections).price).toBe(29_000)
    expect(toPublicReport({ ...report, message_count: 10_001 }, sections).price).toBe(59_000)
  })

  it('membuka semua bagian setelah dibuka kuncinya', () => {
    const open = toPublicReport({ ...report, unlocked: true }, sections)
    expect(open.sections.every((s) => !s.locked)).toBe(true)
    expect(JSON.stringify(open)).toContain('RAHASIA')
    expect(open.freePercent).toBe(100)
  })
})
