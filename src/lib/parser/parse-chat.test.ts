import { describe, expect, it } from 'vitest'
import { parseChatText } from './parse-chat'

const ANDROID = `31/12/24, 21.05 - Pesan dan panggilan terenkripsi end-to-end. Tidak ada orang di luar chat ini yang bisa membaca.
31/12/24, 21.05 - Budi membuat grup "Kantor Hore"
31/12/24, 21.06 - Budi: Selamat malam semua
sebentar ya
31/12/24, 21.07 - Sari: <Media omitted>
01/01/25, 07.15 - Budi: Pesan ini telah dihapus
01/01/25, 07.16 - +62 812-3456-7890: noted <Pesan ini telah diedit>
01/01/25, 07.17 - Sari: Jam 5: ketemu ya`

const IOS = `[31/12/24 21.05.03] Budi: ‎sticker omitted
[31/12/24 21.06.10] Sari: Halo!
[01/01/25 08.00.00] Budi: image omitted`

describe('parseChatText (Android)', () => {
  const chat = parseChatText(ANDROID, 'Kantor Hore')

  it('menandai pesan sistem dan tidak menjadikannya pengirim', () => {
    expect(chat.messages.filter((m) => m.kind === 'system')).toHaveLength(2)
    expect(chat.messages[0].sender).toBeNull()
  })

  it('menggabung baris lanjutan ke pesan sebelumnya', () => {
    expect(chat.messages[2].text).toBe('Selamat malam semua\nsebentar ya')
  })

  it('mengenali media, pesan dihapus, dan penanda diedit', () => {
    expect(chat.messages[3]).toMatchObject({ kind: 'media', sender: 'Sari' })
    expect(chat.messages[4].kind).toBe('deleted')
    expect(chat.messages[5].text).toBe('noted')
  })

  it('memisah pengirim hanya di titik dua pertama', () => {
    expect(chat.messages[6]).toMatchObject({ sender: 'Sari', text: 'Jam 5: ketemu ya' })
  })

  it('mendeteksi format hari-bulan-tahun dan menghasilkan timestamp benar', () => {
    expect(new Date(chat.messages[2].ts).toISOString()).toBe('2024-12-31T21:06:00.000Z')
    expect(chat.platform).toBe('android')
  })
})

describe('parseChatText (iOS dan variasi)', () => {
  it('membaca format iOS dengan karakter tak terlihat', () => {
    const chat = parseChatText(IOS)
    expect(chat.platform).toBe('ios')
    expect(chat.messages[0]).toMatchObject({ kind: 'media', media: 'sticker', sender: 'Budi' })
    expect(chat.messages).toHaveLength(3)
  })

  it('mendeteksi urutan bulan-hari-tahun dari angka di atas 12', () => {
    const chat = parseChatText('12/25/24, 9:05 PM - A: hi\n12/26/24, 9:05 AM - B: yo')
    expect(new Date(chat.messages[0].ts).toISOString()).toBe('2024-12-25T21:05:00.000Z')
  })

  it('menandai grup bila pengirim lebih dari dua', () => {
    const chat = parseChatText('01/01/25, 10.00 - A: a\n01/01/25, 10.01 - B: b\n01/01/25, 10.02 - C: c')
    expect(chat.isGroup).toBe(true)
  })
})
