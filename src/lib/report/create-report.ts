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
      'Buat kategori romantis, kamu perlu konfirmasi dulu kalo udah 18 tahun atau lebih yaaa.',
    )
  }
  if (!payload.participants.includes(payload.me)) {
    throw new PayloadError('me_missing', 'Tandain salah satu peserta sebagai "ini aku" duluu yaaa.')
  }
  if (payload.persona === 'mbak-gendis' && payload.participants.length > 2) {
    throw new PayloadError('persona_group', 'Mbak Gendis cuma baca chat berduaaa. Coba pilih Mas Topik buat grup yaaa.')
  }
  if (payload.messages.length > limits.maxMessages) {
    throw new PayloadError(
      'too_many_messages',
      `Chat ini kepanjangan nihhh. Batas saat ini ${limits.maxMessages} pesan yaaa.`,
    )
  }
  if (payload.messages.length < limits.minMessages) {
    throw new PayloadError(
      'too_few_messages',
      `Chat ini kependekan buat dibacaaa. Minimal ${limits.minMessages} pesan yaaa.`,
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
    if (senderIndex >= participants.length) throw new PayloadError('bad_sender', 'Data chatnya ngga konsisten nihhh.')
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
    throw new PayloadError('single_sender', 'Chat ini cuma punya satu pengirim, jadi ngga bisa dianalisisss.')
  const { publicId } = await createReport({ payload, stats })
  return { publicId }
}
