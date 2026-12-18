import { maskChat } from '@/lib/privacy/mask'
import { ChatFileError, readChatFile } from './read-zip'

self.onmessage = async (event: MessageEvent<File>) => {
  try {
    const parsed = maskChat(await readChatFile(event.data))
    self.postMessage({ ok: true, parsed })
  } catch (error) {
    const message =
      error instanceof ChatFileError
        ? error.message
        : 'File ini tidak bisa dibaca. Coba export ulang chatnya dari WhatsApp.'
    self.postMessage({ ok: false, message })
  }
}
