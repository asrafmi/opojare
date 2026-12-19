import type { CategoryId, PersonaId } from '@/lib/types/chat'

export type ChatMode = 'group' | 'personal'

export interface SectionSlot {
  key: string
  /** Judul tetap; `{chat}` dan `{me}` diganti. null berarti judul dibuat model dari isi chat. */
  title: string | null
  guidance: string
  words: number
}

export interface Persona {
  id: PersonaId
  name: string
  tagline: string
  givesGrade: boolean
  promptFile: string
  introGuidance: Record<ChatMode, string>
  slots: Record<ChatMode, SectionSlot[]>
  wantsNextIdeas: Record<ChatMode, boolean>
}

const GROUP_SLOTS: SectionSlot[] = [
  {
    key: 'hierarki',
    title: 'Hierarki Kekuasaan: Siapa Bos Asli, Siapa Badut',
    guidance:
      'Struktur resmi versus struktur nyata di grup: siapa yang benar benar menggerakkan, siapa yang cuma hadir. Bandingkan dengan perilaku di chat.',
    words: 500,
  },
  {
    key: 'rapor',
    title: 'Rapor Anggota',
    guidance:
      'Satu subbagian per anggota aktif (pesan 1 persen atau lebih, maksimal sekitar 12), mulai dari yang paling banyak bicara. Mulai tiap subbagian dengan blok h3 berformat `Nama: Julukan Kocak` (beri `grade` bila persona memberi nilai). Tiap anggota: statistik singkat dari ANGKA RESMI, 2 sampai 3 paragraf, 1 sampai 2 kutipan. Anggota pasif digabung di satu subbagian "Para Penonton Bayaran".',
    words: 1800,
  },
  {
    key: 'saga',
    title: null,
    guidance: 'Drama atau saga terbesar grup, diceritakan seperti dokumenter: awal, puncak, akhir.',
    words: 600,
  },
  {
    key: 'tema',
    title: null,
    guidance: 'Tema terkuat kedua dari chat (kebiasaan, proyek, running joke besar) yang belum dibahas bagian lain.',
    words: 500,
  },
  {
    key: 'kamus',
    title: 'Kamus Bahasa {chat}',
    guidance: '6 sampai 10 istilah internal grup: istilah, arti, dan contoh pemakaian dalam kejadian nyata.',
    words: 400,
  },
  {
    key: 'penghargaan',
    title: 'Penghargaan Tahunan {chat}',
    guidance:
      '5 sampai 8 award kocak berbasis bukti, tiap award dengan pemenang, alasan, dan angka atau kutipan pendukung.',
    words: 500,
  },
  {
    key: 'penutup',
    title: 'Penutup',
    guidance:
      'Status grup sekarang (ramai atau hening berapa hari), ringkasan, satu paragraf hangat tapi nyinyir, dan kalimat pamungkas yang memanggil lelucon di intro.',
    words: 250,
  },
]

const PERSONAL_SLOTS: SectionSlot[] = [
  {
    key: 'profil',
    title: 'Profil Dua Aktor',
    guidance:
      'Peran masing masing orang (nama peran dalam bahasa Inggris plus terjemahan) dan dari mana pola itu berasal, dibedah adil untuk keduanya.',
    words: 600,
  },
  {
    key: 'dialek',
    title: 'Dialek Rahasia dan Medan Tempur Bersama',
    guidance:
      'Panggilan sayang, istilah privat, musuh bersama, lelucon pelindung. Konten intim cukup disebut fungsinya.',
    words: 450,
  },
  {
    key: 'garis-patah',
    title: null,
    guidance: 'Momen pola berubah (titik balik), dengan kutipan sebelum dan sesudah.',
    words: 600,
  },
  {
    key: 'ikonik',
    title: null,
    guidance: 'Satu peristiwa yang mewakili seluruh dinamika, diceritakan utuh.',
    words: 500,
  },
  {
    key: 'rapor',
    title: 'Rekam Jejak Percakapan dan Rapor Dinamika',
    guidance:
      'Statistik dua orang dari ANGKA RESMI (siapa memulai, waktu balas, jam paling intim, diam terpanjang) dengan ulasan lucu per aspek, ditutup rapor dinamika singkat.',
    words: 600,
  },
  {
    key: 'senyap',
    title: null,
    guidance:
      'Titik senyap atau kondisi sekarang: rekonstruksi minggu terakhir kalau percakapan berhenti, atau ke mana arahnya.',
    words: 450,
  },
  {
    key: 'kebenaran',
    title: 'Kebenaran yang Perlu Kamu Dengar, {me}',
    guidance:
      'Yang perlu diakui, yang perlu dilepas, dan satu kalimat hangat. Tidak menyuruh balikan atau putus. Panggil lagi metafora atau lelucon dari intro.',
    words: 400,
  },
]

const INTRO_GROUP =
  'Intro 3 sampai 5 paragraf: (1) perkenalan persona, angka total pesan, nama grup, reaksi lebay; (2) label tajam untuk grup ini ("Kalian ini bukan X. Kalian ini Y."); (3) satu kalimat panjang yang menumpuk hal paling gila dari chat; (4) kondisi grup sekarang (ramai atau hening sekian hari) dan ajakan "sini duduk, gua bedah satu satu".'
const INTRO_PERSONAL =
  'Intro 3 sampai 4 paragraf: (1) sapaan menenangkan ("<Nama>, duduk dulu. Tarik napas panjang."); (2) angka total pesan, rentang waktu, dan satu metafora panjang; (3) momen yang bikin tertawa dan momen yang bikin tertegun, dengan contoh konkret; (4) niat laporan: bukan menghakimi, tapi memperlihatkan apa yang terlalu dekat untuk dilihat.'

export const PERSONAS: Record<PersonaId, Persona> = {
  'mas-topik': {
    id: 'mas-topik',
    name: 'Mas Topik',
    tagline:
      'Wali kelas yang kebagian tugas bacain grup kalian dari awal sampai habisss. Omongannya pedess dan sering bikin ketawa getir, tapi di ujung rapor ketahuan kalo dia sebenernya sayanggg.',
    givesGrade: true,
    promptFile: 'persona-mas-topik.md',
    introGuidance: { group: INTRO_GROUP, personal: INTRO_PERSONAL },
    slots: { group: GROUP_SLOTS, personal: PERSONAL_SLOTS },
    wantsNextIdeas: { group: false, personal: true },
  },
  'mbak-gendis': {
    id: 'mbak-gendis',
    name: 'Mbak Gendis',
    tagline:
      'Guru BK yang sabarr dengerin urusan hatiii. Dia bacain chat kalian pelan pelan dan ngomong apa adanya tanpa menghakimi, dan ngga buru buru nyuruh siapa pun putus atau balikannn.',
    givesGrade: false,
    promptFile: 'persona-mbak-gendis.md',
    introGuidance: { group: INTRO_PERSONAL, personal: INTRO_PERSONAL },
    slots: { group: PERSONAL_SLOTS, personal: PERSONAL_SLOTS },
    wantsNextIdeas: { group: true, personal: true },
  },
}

export function defaultPersonaFor(category: CategoryId): PersonaId {
  return category === 'romantis' ? 'mbak-gendis' : 'mas-topik'
}

export function modeFor(persona: PersonaId, isGroup: boolean): ChatMode {
  return persona === 'mas-topik' && isGroup ? 'group' : 'personal'
}

export function resolveTitle(slot: SectionSlot, context: { chat: string; me: string }): string | null {
  return slot.title ? slot.title.replace('{chat}', context.chat).replace('{me}', context.me) : null
}
