import { useMemo } from 'react'
import { applyNameMap, summarizeParticipants } from '@/lib/parser/participants'
import type { ParsedChat, ParticipantSummary } from '@/lib/types/chat'
import type { WizardData } from './types'

export function composeNameMap(
  parsed: ParsedChat,
  merge: Record<string, string>,
  rename: Record<string, string>,
): Record<string, string> {
  const names = new Set(parsed.messages.map((m) => m.sender).filter((s): s is string => s !== null))
  const map: Record<string, string> = {}
  for (const name of names) {
    const merged = merge[name] ?? name
    map[name] = rename[merged]?.trim() || merged
  }
  return map
}

export function displayName(data: WizardData, key: string): string {
  return data.rename[key]?.trim() || key
}

export interface FinalChat {
  chat: ParsedChat
  summary: ParticipantSummary[]
  /** Nama peserta setelah digabung, sebelum diberi nama panggilan. */
  mergedNames: string[]
}

export function useFinalChat(data: WizardData): FinalChat | null {
  const { parsed, merge, rename } = data
  return useMemo(() => {
    if (!parsed) return null
    const chat = applyNameMap(parsed, composeNameMap(parsed, merge, rename))
    const mergedOnly = applyNameMap(parsed, composeNameMap(parsed, merge, {}))
    return {
      chat,
      summary: summarizeParticipants(chat.messages),
      mergedNames: summarizeParticipants(mergedOnly.messages).map((p) => p.name),
    }
  }, [parsed, merge, rename])
}
