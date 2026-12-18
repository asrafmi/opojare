import 'server-only'
import { limitsEnv } from '@/lib/env'
import { fromWireMessages } from '@/lib/parser/participants'
import { isPhoneLikeName, maskSensitiveText } from '@/lib/privacy/mask'
import { computeStats } from '@/lib/stats/compute-stats'
import type { CreateReportPayload, WireMessage } from '@/lib/types/chat'
import { createReport } from '@/lib/supabase/reports'

export class PayloadError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

/** Server tidak percaya penyamaran dari klien: nomor disamarkan ulang dan aturan produk diperiksa ulang. */
export function sanitizePayload(payload: CreateReportPayload): CreateReportPayload {
  const limits = limitsEnv()
  if (payload.category === 'romantis' && !payload.ageConfirmed) {
    throw new PayloadError(
      'age_unconfirmed',
      'Untuk kategori romantis kamu perlu mengonfirmasi usia 18 tahun atau lebih.',
    )
  }
  if (!payload.participants.includes(payload.me)) {
    throw new PayloadError('me_missing', 'Tandai salah satu peserta sebagai "ini saya".')
  }
  if (payload.persona === 'mbak-gendis' && payload.participants.length > 2) {
    throw new PayloadError('persona_group', 'Mbak Gendis hanya membaca chat berdua. Coba pilih Mas Topik untuk grup.')
  }
  if (payload.messages.length > limits.maxMessages) {
    throw new PayloadError('too_many_messages', `Chat ini terlalu panjang. Batas saat ini ${limits.maxMessages} pesan.`)
  }
  if (payload.messages.length < limits.minMessages) {
    throw new PayloadError(
      'too_few_messages',
      `Chat ini terlalu pendek untuk dibaca. Minimal ${limits.minMessages} pesan.`,
    )
  }

  const aliases = new Map<string, string>()
  const rename = (name: string): string => {
    if (!isPhoneLikeName(name)) return name
    if (!aliases.has(name)) aliases.set(name, `Nomor Misterius ${aliases.size + 1}`)
    return aliases.get(name) as string
  }
  const participants = payload.participants.map(rename)
  const messages = payload.messages.map((m): WireMessage => {
    const [ts, senderIndex, kind, text, media] = m
    if (senderIndex >= participants.length) throw new PayloadError('bad_sender', 'Data chat tidak konsisten.')
    const clean = kind === 'text' ? maskSensitiveText(text) : ''
    return media ? [ts, senderIndex, kind, clean, media] : [ts, senderIndex, kind, clean]
  })

  return {
    ...payload,
    me: rename(payload.me),
    participants,
    messages,
    chatName: payload.chatName && maskSensitiveText(payload.chatName),
  }
}

export async function createReportFromPayload(raw: CreateReportPayload): Promise<{ publicId: string }> {
  const payload = sanitizePayload(raw)
  const stats = computeStats(fromWireMessages(payload.participants, payload.messages))
  if (stats.people.length < 2)
    throw new PayloadError('single_sender', 'Chat ini hanya punya satu pengirim, tidak bisa dianalisis.')
  const { publicId } = await createReport({ payload, stats })
  return { publicId }
}
