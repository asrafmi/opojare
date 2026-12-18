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

export const CATEGORIES: { id: CategoryId; label: string; hint: string; persona: string }[] = [
  { id: 'romantis', label: 'Romantis', hint: 'Pacar, gebetan, mantan, suami atau istri', persona: 'Mbak Gendis' },
  { id: 'grup-teman', label: 'Grup teman', hint: 'Tongkrongan, alumni, komunitas', persona: 'Mas Topik' },
  { id: 'sahabat', label: 'Sahabat', hint: 'Chat berdua dengan sahabat', persona: 'Mas Topik' },
  { id: 'keluarga', label: 'Keluarga', hint: 'Grup keluarga atau chat dengan saudara', persona: 'Mas Topik' },
  { id: 'kerja', label: 'Kerja', hint: 'Grup kantor, tim, atau rekan kerja', persona: 'Mas Topik' },
  { id: 'lainnya', label: 'Lainnya', hint: 'Teman sekos, tetangga, komunitas', persona: 'Mas Topik' },
]
