import type { CategoryId, ParsedChat, PersonaId, ReportLanguage } from '@/lib/types/chat'

export interface WizardData {
  category: CategoryId | null
  ageConfirmed: boolean
  parsed: ParsedChat | null
  /** Nama asal → nama tujuan (gabung profil). */
  merge: Record<string, string>
  /** Nama setelah digabung → nama panggilan. */
  rename: Record<string, string>
  me: string | null
  language: ReportLanguage
  persona: PersonaId | null
}

export const INITIAL_DATA: WizardData = {
  category: null,
  ageConfirmed: false,
  parsed: null,
  merge: {},
  rename: {},
  me: null,
  language: 'id',
  persona: null,
}

export interface StepProps {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  next: () => void
  back: () => void
}

/**
 * Kategori yang tampil di langkah 1. Sahabat, keluarga, kerja, dan lainnya disembunyikan
 * sampai persona barunya (Kak Sasa, Bude Sri, dan Bang Ojan) siap. Tinggal tambahkan id-nya ke sini.
 */
export const ENABLED_CATEGORY_IDS: readonly CategoryId[] = ['romantis', 'grup-teman']

export const CATEGORIES: { id: CategoryId; label: string; hint: string; persona: string; personaId: PersonaId }[] = [
  {
    id: 'romantis',
    label: 'Romantis',
    hint: 'Chat sama pacar, gebetan, mantan, atau pasangannn. Siapa yang sering nyapa duluan, siapa yang suka ngilang, dan apa sih yang sebenernya lagi kalian ributin, Mbak Gendis bacain pelan pelannn.',
    persona: 'Mbak Gendis',
    personaId: 'mbak-gendis',
  },
  {
    id: 'grup-teman',
    label: 'Grup teman',
    hint: 'Grup tongkrongan, alumni, atau komunitas yang notifnya ngga pernah sepiii. Siapa yang paling cerewet dan siapa yang cuma nongol pas ada yang traktir, bakal ketahuan semuaaa.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'sahabat',
    label: 'Sahabat',
    hint: 'Chat berdua sama sahabat yang udah kayak saudara sendiriii. Mas Topik cari tau siapa yang lebih sering curhat, siapa yang lebih sering jadi pendengar, dan receh apa yang cuma kalian berdua ngertiii.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'keluarga',
    label: 'Keluarga',
    hint: 'Grup keluarga besar atau chat sama saudaraaa. Dari ucapan selamat pagi yang rutin tiap hari sampe debat siapa yang kebagian ngurus arisan, semuanya dicatettt.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'kerja',
    label: 'Kerja',
    hint: 'Grup kantor, tim proyek, atau chat sama rekan kerjaaa. Siapa yang beneran gerak, siapa yang cuma bisa bales "noted", dan siapa yang tiba tiba ngilang tiap ada revisiii.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'lainnya',
    label: 'Lainnya',
    hint: 'Chat sama temen kos, tetangga, atau komunitas yang ngga masuk kategori lainnn. Tenang aja, Mas Topik tetep baca sampe habiss dan nyari pola yang cuma kelihatan kalo dibaca utuhhh.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
]
