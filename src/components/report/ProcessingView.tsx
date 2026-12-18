'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

export function ProcessingView({ stage, progress }: { stage: string | null; progress: number }) {
  const [copied, setCopied] = useState(false)

  async function copyLink(): Promise<void> {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
  }

  return (
    <main id="utama" className="mx-auto max-w-xl px-5 py-16">
      <p className="font-hand text-2xl text-ink-dark">sebentar ya, lagi dibaca</p>
      <h1 className="mt-1 font-serif text-4xl">Rapormu sedang ditulis</h1>
      <p className="mt-3 text-pencil-soft">
        Persona membaca seluruh chatmu dari awal sampai akhir. Chat kecil biasanya selesai dalam beberapa menit, chat
        besar bisa lebih lama.
      </p>

      <div
        className="mt-6 h-4 rounded-full bg-rule-soft"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label="Kemajuan penulisan laporan"
      >
        <div className="h-4 rounded-full bg-pen transition-all" style={{ width: `${Math.max(4, progress)}%` }} />
      </div>
      <p className="mt-2 text-sm text-pencil-soft" role="status">
        {stage ? `Tahap: ${stage}` : 'Menunggu giliran'} ({progress}%)
      </p>

      <div className="mt-8 rounded-card border-2 border-rule bg-wash p-4">
        <p className="font-semibold">Boleh tutup tab ini, tapi simpan linknya.</p>
        <p className="mt-1 text-pencil-soft">
          Tanpa akun, link ini satu satunya cara membuka laporanmu. Laporan disimpan 1 bulan.
        </p>
        <Button className="mt-3" variant="secondary" type="button" onClick={() => void copyLink()}>
          {copied ? 'Link tersalin' : 'Salin link laporan'}
        </Button>
      </div>
    </main>
  )
}
