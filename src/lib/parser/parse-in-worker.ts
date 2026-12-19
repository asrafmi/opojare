import type { ParsedChat } from '@/lib/types/chat'

type WorkerReply = { ok: true; parsed: ParsedChat } | { ok: false; message: string }

/** Membuka zip dan mem-parse di Web Worker, nomor HP sudah disamarkan di hasilnya. */
export function parseInWorker(file: File): Promise<ParsedChat> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./parse.worker.ts', import.meta.url))
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      worker.terminate()
      if (event.data.ok) resolve(event.data.parsed)
      else reject(new Error(event.data.message))
    }
    worker.onerror = () => {
      worker.terminate()
      reject(new Error('Filenya ngga bisa dibacaaa. Coba export ulang chatnya dari WhatsApp yaaa.'))
    }
    worker.postMessage(file)
  })
}
