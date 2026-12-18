import type { ChatMessage, ParticipantSummary, ParsedChat, WireMessage } from '@/lib/types/chat'

export function summarizeParticipants(messages: ChatMessage[]): ParticipantSummary[] {
  const counts = new Map<string, number>()
  for (const m of messages) {
    if (m.sender && m.kind !== 'system') counts.set(m.sender, (counts.get(m.sender) ?? 0) + 1)
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1
  return [...counts.entries()]
    .map(([name, messages]) => ({ name, messages, share: messages / total }))
    .sort((a, b) => b.messages - a.messages)
}

/** Peta nama asal → nama baru. Dipakai untuk gabung profil dan rapikan nama. */
export function applyNameMap(chat: ParsedChat, nameMap: Record<string, string>): ParsedChat {
  const messages = chat.messages.map((m) =>
    m.sender && nameMap[m.sender] ? { ...m, sender: nameMap[m.sender].trim() || m.sender } : m,
  )
  const senders = new Set(messages.map((m) => m.sender).filter((s): s is string => s !== null))
  return { ...chat, messages, isGroup: senders.size > 2 }
}

export function dropSystemMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.filter((m) => m.kind !== 'system' && m.sender !== null)
}

/** Format ringkas untuk dikirim ke server: tanpa pesan sistem, pengirim sebagai indeks. */
export function toWireMessages(messages: ChatMessage[]): { participants: string[]; wire: WireMessage[] } {
  const human = dropSystemMessages(messages)
  const participants = [...new Set(human.map((m) => m.sender as string))]
  const index = new Map(participants.map((name, i) => [name, i]))
  const wire = human.map((m): WireMessage => {
    const kind = m.kind as 'text' | 'media' | 'deleted'
    const base: [number, number, 'text' | 'media' | 'deleted', string] = [
      m.ts,
      index.get(m.sender as string) as number,
      kind,
      m.text,
    ]
    return m.media ? [...base, m.media] : base
  })
  return { participants, wire }
}

export function fromWireMessages(participants: string[], wire: WireMessage[]): ChatMessage[] {
  return wire.map(([ts, senderIndex, kind, text, media], id) => ({
    id,
    ts,
    sender: participants[senderIndex] ?? 'Tidak dikenal',
    text,
    kind,
    ...(media ? { media } : {}),
  }))
}
