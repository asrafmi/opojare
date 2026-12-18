import type { ChatMessage, ParsedChat } from '@/lib/types/chat'

const PHONE_PATTERNS: RegExp[] = [
  /(?<!\d)(?:\+?62|0)[\s.-]?8\d{1,3}[\s.-]?\d{3,4}[\s.-]?\d{2,5}(?!\d)/g,
  /(?<![\w])\+\d{1,3}[\s.-]?\(?\d{2,4}\)?(?:[\s.-]?\d{2,5}){2,4}(?!\d)/g,
  /(?<!\d)\d{10,16}(?!\d)/g,
]
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g
const PHONE_LIKE_NAME = /^\+?[\d\s().-]{8,}$/

export function maskSensitiveText(text: string): string {
  let out = text.replace(EMAIL, '[email]')
  for (const pattern of PHONE_PATTERNS) out = out.replace(pattern, '[nomor]')
  return out
}

export function isPhoneLikeName(name: string): boolean {
  return PHONE_LIKE_NAME.test(name.trim())
}

/** Menyamarkan nomor di teks dan mengganti nama pengirim berupa nomor menjadi "Nomor Misterius N". */
export function maskChat(chat: ParsedChat): ParsedChat {
  const aliases = new Map<string, string>()
  const aliasFor = (name: string): string => {
    if (!isPhoneLikeName(name)) return name
    const existing = aliases.get(name)
    if (existing) return existing
    const alias = `Nomor Misterius ${aliases.size + 1}`
    aliases.set(name, alias)
    return alias
  }
  const messages: ChatMessage[] = chat.messages.map((m) => ({
    ...m,
    sender: m.sender === null ? null : aliasFor(m.sender),
    text: maskSensitiveText(m.text),
  }))
  return { ...chat, messages }
}
