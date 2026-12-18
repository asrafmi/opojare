import { describe, expect, it } from 'vitest'
import { parseChatText } from '@/lib/parser/parse-chat'
import { computeStats } from './compute-stats'

const RAW = `01/03/25, 09.00 - Ani: Pagi semua, rapat jam 10 ya
01/03/25, 09.02 - Budi: noted
01/03/25, 09.10 - Ani: @Budi tolong siapkan laporan klien
01/03/25, 23.30 - Budi: laporan klien sudah selesai bos
02/03/25, 00.10 - Ani: <Media omitted>
03/03/25, 10.00 - Budi: Pesan ini telah dihapus
10/03/25, 08.00 - Ani: laporan klien revisi lagi ya
10/03/25, 08.30 - Budi: siap`

const now = Date.UTC(2025, 2, 20)
const stats = computeStats(parseChatText(RAW).messages, now)

describe('computeStats', () => {
  it('menghitung total, rentang, dan hari aktif', () => {
    expect(stats.total).toBe(8)
    expect(stats.spanDays).toBe(9)
    expect(stats.activeDays).toBe(4)
  })

  it('menghitung porsi pesan dan siapa memulai obrolan (jeda > 6 jam)', () => {
    const ani = stats.people.find((p) => p.name === 'Ani')
    const budi = stats.people.find((p) => p.name === 'Budi')
    expect(ani?.messages).toBe(4)
    expect(ani?.share).toBe(50)
    expect(ani?.starts).toBe(2)
    expect(budi?.starts).toBe(2)
  })

  it('menghitung median waktu balas dan persen setelah jam 22', () => {
    const budi = stats.people.find((p) => p.name === 'Budi')
    expect(budi?.medianReplyMinutes).toBe(16)
    expect(stats.afterTenShare).toBe(13)
  })

  it('menghitung celah diam terpanjang dan hening sejak pesan terakhir', () => {
    expect(stats.longestSilence).toMatchObject({ days: 6, from: '2025-03-03', to: '2025-03-10' })
    expect(stats.silentSinceLastDays).toBe(9)
  })

  it('menghitung metrik kerja dan mengabaikan kata fungsi di kata teratas', () => {
    const budi = stats.people.find((p) => p.name === 'Budi')
    expect(budi?.ack).toBe(2)
    expect(stats.people.find((p) => p.name === 'Ani')?.mentionsMade).toBe(1)
    expect(stats.topWords[0]).toBe('laporan')
    expect(stats.topWords).not.toContain('ya')
  })

  it('menghitung media dan pesan dihapus', () => {
    expect(stats.deleted).toBe(1)
    expect(stats.firstMessages[0].text).toContain('Pagi semua')
  })
})
