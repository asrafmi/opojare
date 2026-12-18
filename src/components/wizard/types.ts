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

export const CATEGORIES: { id: CategoryId; label: string; hint: string; persona: string; personaId: PersonaId }[] = [
  {
    id: 'romantis',
    label: 'Romantis',
    hint: 'Chat sama pacar, gebetan, mantan, atau pasangan. Siapa yang sering nyapa duluan, siapa yang suka ngilang, dan apa yang sebenarnya lagi kalian ributin, Mbak Gendis baca pelan pelan.',
    persona: 'Mbak Gendis',
    personaId: 'mbak-gendis',
  },
  {
    id: 'grup-teman',
    label: 'Grup teman',
    hint: 'Grup tongkrongan, alumni, atau komunitas yang notifikasinya nggak pernah sepi. Siapa yang paling cerewet dan siapa yang cuma nongol pas ada yang traktir, bakal ketahuan semua.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'sahabat',
    label: 'Sahabat',
    hint: 'Chat berdua sama sahabat yang udah kayak saudara sendiri. Mas Topik cari tahu siapa yang lebih sering curhat, siapa yang lebih sering jadi pendengar, dan receh apa yang cuma kalian berdua ngerti.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'keluarga',
    label: 'Keluarga',
    hint: 'Grup keluarga besar atau chat sama saudara. Dari ucapan selamat pagi yang rutin tiap hari sampai debat siapa yang kebagian ngurus arisan, semuanya dicatat.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'kerja',
    label: 'Kerja',
    hint: 'Grup kantor, tim proyek, atau chat sama rekan kerja. Siapa yang beneran gerak, siapa yang cuma bisa balas "noted", dan siapa yang mendadak ngilang tiap ada revisi.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
  {
    id: 'lainnya',
    label: 'Lainnya',
    hint: 'Chat sama teman sekos, tetangga, atau komunitas yang nggak masuk kategori lain. Tenang, Mas Topik tetap baca sampai habis dan cari pola yang cuma kelihatan kalau dibaca utuh.',
    persona: 'Mas Topik',
    personaId: 'mas-topik',
  },
]
