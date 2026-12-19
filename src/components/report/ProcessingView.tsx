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
      <p className="font-hand text-2xl text-ink-dark">bentar yaa, lagi dibacaaa</p>
      <h1 className="mt-1 font-serif text-4xl">Rapor kamu lagi ditulis nihhh</h1>
      <p className="mt-3 text-pencil-soft">
        Persona lagi baca seluruh chat kamuu dari awal sampe akhirrr. Chat kecil biasanya kelar dalam beberapa menit,
        kalo chatnya gede bisa lebih lama yaaa.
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
        {stage ? `Lagi di tahap: ${stage}` : 'Nungguin giliran duluu'} ({progress}%)
      </p>

      <div className="mt-8 rounded-card border-2 border-rule bg-wash p-4">
        <p className="font-semibold">Boleh kok nutup tab ini, tapi simpan linknya duluu yaaa.</p>
        <p className="mt-1 text-pencil-soft">
          Soalnya tanpa akun, link ini satu satunya cara buat buka laporan kamuuu. Laporannya disimpen 1 bulannn.
        </p>
        <Button className="mt-3" variant="secondary" type="button" onClick={() => void copyLink()}>
          {copied ? 'Linknya udah kesalinn' : 'Salin link laporannyaa'}
        </Button>
      </div>
    </main>
  )
}
