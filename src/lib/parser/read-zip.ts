import JSZip from 'jszip'
import { parseChatText } from './parse-chat'
import type { ParsedChat } from '@/lib/types/chat'

export class ChatFileError extends Error {}

function chatNameFromFile(path: string): string | null {
  const file = path.split('/').pop() ?? ''
  const match = /^WhatsApp Chat (?:with|-|dengan)\s+(.+)\.txt$/i.exec(file)
  return match ? match[1].trim() : null
}

/** Membaca zip export WhatsApp (atau file .txt langsung) dan mem-parse-nya. Media diabaikan. */
export async function readChatFile(file: Blob & { name?: string }): Promise<ParsedChat> {
  if (file.name?.toLowerCase().endsWith('.txt')) {
    return parseChatText(await file.text(), chatNameFromFile(file.name))
  }

  let zip: JSZip
  try {
    zip = await JSZip.loadAsync(file)
  } catch {
    throw new ChatFileError('File ini bukan zip yang valid. Coba export ulang chatnya dari WhatsApp.')
  }

  const textFiles = Object.values(zip.files).filter((f) => !f.dir && f.name.toLowerCase().endsWith('.txt'))
  if (textFiles.length === 0) {
    throw new ChatFileError(
      'Tidak ada file chat (.txt) di dalam zip. Pastikan kamu memakai fitur "Export chat" di WhatsApp.',
    )
  }
  const preferred =
    textFiles.find((f) => /(^|\/)_chat\.txt$/i.test(f.name)) ??
    textFiles.find((f) => /whatsapp chat/i.test(f.name)) ??
    textFiles[0]

  const parsed = parseChatText(await preferred.async('string'), chatNameFromFile(preferred.name))
  if (parsed.messages.length === 0) {
    throw new ChatFileError('Isi chat tidak bisa dibaca. Format export ini belum kami kenali.')
  }
  return parsed
}
