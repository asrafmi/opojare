// Membuat chat SINTETIS (tokoh dan kejadian rekaan) untuk test dan eval. Jalankan: pnpm exec tsx fixtures/generate.ts
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

function rng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

interface Line {
  ts: Date
  who: string
  text: string
}

const pad = (n: number): string => String(n).padStart(2, '0')
const fmt = (l: Line): string =>
  `${pad(l.ts.getUTCDate())}/${pad(l.ts.getUTCMonth() + 1)}/${String(l.ts.getUTCFullYear()).slice(2)}, ${pad(l.ts.getUTCHours())}.${pad(l.ts.getUTCMinutes())} - ${l.who}: ${l.text}`

function pick<T>(r: () => number, items: T[]): T {
  return items[Math.floor(r() * items.length)]
}

function office(): string {
  const r = rng(7)
  const people: Record<string, { weight: number; hours: [number, number]; lines: string[] }> = {
    'Pak Hendra': {
      weight: 3,
      hours: [6, 22],
      lines: [
        'Selamat pagi tim, semangat pagi!',
        'Gampang itu, tinggal dikerjakan saja',
        'Besok klien datang, pastikan semua beres',
        'Kenapa belum ada update dari kemarin?',
        'Tolong dicek lagi, kemarin saya lihat masih error',
        'Saya tidak mau tahu, Jumat harus naik',
        'Bagus. Lanjutkan.',
        'Siapa yang bertanggung jawab di bagian ini?',
        'Rapat jam 4 ya, semua wajib hadir',
      ],
    },
    'Mbak Rina': {
      weight: 5,
      hours: [8, 21],
      lines: [
        'Guys, update progres Migrasi CRM hari ini ya',
        'Klien minta revisi lagi, katanya tombolnya kurang biru',
        'Tolong jangan deploy hari Jumat, please',
        'Aku follow up lagi ke PT Maju Jaya, mereka belum balas dari kemarin',
        'Deadline mundur dua hari, tapi jangan senang dulu',
        'Siapa yang pegang ticket ini? Tolong tag dirimu sendiri',
        'Notulen rapat sudah aku kirim, mohon dibaca bukan cuma di-noted',
        'Kita butuh keputusan hari ini, bukan minggu depan',
      ],
    },
    Dimas: {
      weight: 6,
      hours: [10, 26],
      lines: [
        'sebentar lagi selesai kok',
        'ini bug dari kemarin ternyata kurang satu titik koma',
        'deploy dulu ya, semoga aman',
        'udah aku fix, cek di staging',
        'kok bisa jalan di laptopku ya',
        'lagi lembur nih, jangan ada yang ganggu',
        'siapa yang ubah config tanpa bilang?',
        'migrasi data selesai, tinggal verifikasi',
        'jangan Jumat, aku capek',
      ],
    },
    Fajar: {
      weight: 4,
      hours: [9, 19],
      lines: [
        'noted',
        'siap',
        'otw',
        'oke bos',
        'aku cek dulu ya',
        'makan di Padang yuk, kapan nih?',
        'wkwk iya bener',
        'noted bang',
        'aku di kantor kok, cuma lagi di pantry',
      ],
    },
    Sekar: {
      weight: 3,
      hours: [9, 18],
      lines: [
        'desain halaman login sudah aku update di Figma',
        'tolong kasih feedback sebelum jam 3 ya',
        'warna biru yang mana lagi sih yang klien mau',
        'aku sudah revisi tiga kali, ini yang keempat',
        'font-nya sudah sesuai brand guideline kok',
        'kenapa tombolnya jadi merah di production?',
      ],
    },
    Bayu: {
      weight: 2,
      hours: [9, 17],
      lines: [
        'nemu bug lagi di halaman laporan',
        'testing selesai, ada 3 isu minor',
        'tolong jangan bilang "works on my machine" lagi',
        'regresi di fitur export, ketahuan kan',
        'siap aku test ulang',
      ],
    },
    Citra: {
      weight: 2,
      hours: [8, 17],
      lines: [
        'pengingat: absen jangan lupa ya',
        'jangan lupa isi timesheet sebelum Jumat',
        'selamat ulang tahun untuk Fajar! kue di pantry ya',
        'ada rencana outing bulan depan, tolong isi polling',
        'tolong cek email dari HR ya',
      ],
    },
    Anton: {
      weight: 1,
      hours: [10, 20],
      lines: ['klien baru tertarik nih', 'siapa bisa bantu demo besok?', 'kita bisa janji fitur itu kan?', 'noted'],
    },
  }
  const names = Object.keys(people)
  const total = names.reduce((a, n) => a + people[n].weight, 0)
  const pickPerson = (): string => {
    let x = r() * total
    for (const n of names) {
      x -= people[n].weight
      if (x <= 0) return n
    }
    return names[0]
  }

  const lines: Line[] = []
  const start = Date.UTC(2025, 8, 1)
  for (let day = 0; day < 120; day++) {
    const date = new Date(start + day * 86_400_000)
    const dow = date.getUTCDay()
    const isWeekend = dow === 0 || dow === 6
    if (day >= 71 && day <= 79) continue
    const count = isWeekend ? (r() < 0.25 ? 3 : 0) : 5 + Math.floor(r() * 12)
    let hour = 8
    for (let i = 0; i < count; i++) {
      const who = pickPerson()
      const [from, to] = people[who].hours
      hour = Math.min(to, Math.max(from, hour + Math.floor(r() * 2)))
      const ts = new Date(
        date.getTime() + (hour % 24) * 3_600_000 + Math.floor(r() * 59) * 60_000 + (hour >= 24 ? 86_400_000 : 0),
      )
      lines.push({ ts, who, text: pick(r, people[who].lines) })
      if (r() < 0.3) {
        const other = pickPerson()
        lines.push({
          ts: new Date(ts.getTime() + 60_000 * (1 + Math.floor(r() * 4))),
          who: other,
          text: pick(r, people[other].lines),
        })
      }
    }
  }
  lines.sort((a, b) => a.ts.getTime() - b.ts.getTime())
  const header = `01/09/25, 08.00 - Pesan dan panggilan terenkripsi end-to-end. Tidak ada orang di luar chat ini yang bisa membaca.\n01/09/25, 08.00 - Pak Hendra membuat grup "Tim Kerja Keras"`
  return `${header}\n${lines.map(fmt).join('\n')}\n`
}

function couple(): string {
  const r = rng(21)
  const lines: Line[] = []
  const say = (ts: Date, who: string, text: string): void => {
    lines.push({ ts, who, text })
  }
  const start = Date.UTC(2025, 3, 5)
  const dayLines = {
    Laras: [
      'pagi sayang, udah sarapan belum?',
      'aku capek banget hari ini, kerjaan numpuk',
      'nanti malam jadi nonton?',
      'kamu kok belum balas dari tadi',
      'kangen',
      'aku masak nasi goreng buat kamu, nanti mampir ya',
      'hati hati di jalan ya sayang',
      'kamu tuh selalu begitu deh kalau lagi sibuk',
    ],
    Dimas: [
      'udah sayang, kamu?',
      'maaf ya tadi rapat panjang banget',
      'jadi dong, aku jemput jam 7',
      'maaf sayang, hp aku mati',
      'aku juga kangen',
      'enak banget, makasih ya sayang',
      'siap, kamu juga ya',
      'aku lagi capek, nanti aja ya ngobrolnya',
    ],
  }
  for (let day = 0; day < 240; day++) {
    const date = new Date(start + day * 86_400_000)
    if (day >= 150 && day <= 158) continue
    const base = day >= 130 && day < 150 ? 3 : 8 + Math.floor(r() * 10)
    let hour = 7
    for (let i = 0; i < base; i++) {
      const laras = r() < (day >= 130 && day < 150 ? 0.7 : 0.55)
      const who = laras ? 'Laras' : 'Dimas'
      hour = Math.min(23, hour + Math.floor(r() * 2))
      const ts = new Date(date.getTime() + hour * 3_600_000 + Math.floor(r() * 59) * 60_000)
      say(ts, who, pick(r, dayLines[who as 'Laras' | 'Dimas']))
    }
  }
  say(new Date(Date.UTC(2025, 8, 1, 20, 5)), 'Laras', 'aku mau ngomong soal kita, tapi bukan lewat chat')
  say(new Date(Date.UTC(2025, 8, 1, 20, 40)), 'Dimas', 'iya, besok kita ketemu ya. maaf selama ini aku sibuk terus')
  lines.sort((a, b) => a.ts.getTime() - b.ts.getTime())
  return `${lines.map(fmt).join('\n')}\n`
}

writeFileSync(join(process.cwd(), 'fixtures', 'office-group.txt'), office())
writeFileSync(join(process.cwd(), 'fixtures', 'couple.txt'), couple())
console.log('fixtures ditulis')
