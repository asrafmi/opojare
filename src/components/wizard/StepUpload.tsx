'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { parseInWorker } from '@/lib/parser/parse-in-worker'
import type { StepProps } from './types'

export function StepUpload({ update, next, back }: StepProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isReading, setIsReading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(file: File | undefined): Promise<void> {
    if (!file) return
    setError(null)
    setIsReading(true)
    try {
      const parsed = await parseInWorker(file)
      update({ parsed, merge: {}, rename: {}, me: null })
      next()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Filenya ngga bisa dibacaaa.')
    } finally {
      setIsReading(false)
    }
  }

  return (
    <div>
      <h2 className="font-serif text-3xl">Unggah chat WhatsApp kamuuu</h2>

      <p className="mt-4 text-sm font-semibold">Chatnya dari mana nihhh?</p>
      <ul className="mt-2 flex flex-wrap gap-2" aria-label="Sumber chat">
        <li className="rounded-lg border-2 border-pen bg-wash px-4 py-2 font-semibold text-pen-dark">WhatsApp</li>
        <li className="rounded-lg border-2 border-dashed border-rule px-4 py-2 text-pencil-soft">
          Telegram, segera hadirrr
        </li>
        <li className="rounded-lg border-2 border-dashed border-rule px-4 py-2 text-pencil-soft">
          Instagram, segera hadirrr
        </li>
      </ul>

      <details className="mt-5 rounded-card border-2 border-rule p-4">
        <summary className="cursor-pointer font-semibold">Gimana sih cara export chat dari WhatsApp yaaa?</summary>
        <div className="mt-3 space-y-3 text-pencil-soft">
          <p>
            <strong className="text-pencil">Android:</strong> buka chatnya, ketuk titik tiga, pilih Lainnya, terus Ekspor
            chattt. Pilih <em>Tanpa media</em> yaaa. Simpan file zip atau txt hasilnyaaa.
          </p>
          <p>
            <strong className="text-pencil">iPhone:</strong> buka chatnya, ketuk nama kontak atau grup di atas, gulir ke
            bawah, pilih Ekspor chat, terus pilih <em>Tanpa media</em> yaaa. Simpan ke Berkas yaaa.
          </p>
        </div>
      </details>

      <div className="mt-5 rounded-card border-2 border-dashed border-pen p-6 text-center">
        <input
          ref={inputRef}
          id="chat-file"
          type="file"
          accept=".zip,.txt,application/zip,text/plain"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <label htmlFor="chat-file" className="block font-semibold">
          File export chat kamuu (.zip atau .txt)
        </label>
        <p className="mt-1 text-sm text-pencil-soft">
          Filenya dibuka di browser kamuu. Nomor HP disamarin dulu sebelum ada yang dikirim ke serverrr.
        </p>
        <Button className="mt-4" onClick={() => inputRef.current?.click()} disabled={isReading} type="button">
          {isReading ? 'Lagi dibaca, bentarr...' : 'Pilih filee'}
        </Button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border-2 border-ink-dark p-3 text-ink-dark">
          {error}
        </p>
      )}

      <div className="mt-6">
        <Button variant="ghost" onClick={back} type="button">
          Kembalii
        </Button>
      </div>
    </div>
  )
}
