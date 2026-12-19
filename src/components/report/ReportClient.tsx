'use client'

import { useCallback, useEffect, useState } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import type { PublicReport } from '@/lib/report/types'
import { ProcessingView } from './ProcessingView'
import { ReportView } from './ReportView'
import type { ApiEnvelope, ReportState } from './types'

const POLL_MS = 3000

interface StatusData {
  status: 'queued' | 'processing' | 'done' | 'failed'
  stage: string | null
  progress: number
  errorCode: string | null
}

const FAILURE_COPY: Record<string, string> = {
  refused_minor:
    'Mbak Gendis ngga bisa nulis analisis romantis buat chat iniii. Kalo chatnya bukan romantis, coba ulang pakai kategori yang lainn yaaa.',
}

export function ReportClient({ publicId }: { publicId: string }) {
  const [state, setState] = useState<ReportState>({ kind: 'loading' })

  const loadReport = useCallback(async () => {
    const res = await fetch(`/api/reports/${publicId}`, { cache: 'no-store' })
    const json = (await res.json()) as ApiEnvelope<PublicReport>
    if (res.ok && json.data) setState({ kind: 'ready', report: json.data })
    else if (res.status === 404) setState({ kind: 'missing' })
  }, [publicId])

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    async function poll(): Promise<void> {
      try {
        const res = await fetch(`/api/reports/${publicId}/status`, { cache: 'no-store' })
        if (cancelled) return
        if (res.status === 404) return setState({ kind: 'missing' })
        const json = (await res.json()) as ApiEnvelope<StatusData>
        const status = json.data
        if (!status) throw new Error('status kosong')
        if (status.status === 'done') return await loadReport()
        if (status.status === 'failed') return setState({ kind: 'failed', code: status.errorCode })
        setState({ kind: 'processing', stage: status.stage, progress: status.progress })
      } catch {
        if (cancelled) return
      }
      timer = setTimeout(() => void poll(), POLL_MS)
    }

    void poll()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [publicId, loadReport])

  async function remove(): Promise<void> {
    const res = await fetch(`/api/reports/${publicId}`, { method: 'DELETE' })
    if (res.ok) setState({ kind: 'deleted' })
  }

  switch (state.kind) {
    case 'loading':
      return (
        <p className="p-8 text-center text-pencil-soft" role="status">
          Lagi bukain laporannyaaa...
        </p>
      )
    case 'processing':
      return <ProcessingView stage={state.stage} progress={state.progress} />
    case 'ready':
      return <ReportView report={state.report} onUnlocked={loadReport} onDelete={remove} />
    case 'failed':
      return (
        <Message
          title="Yaah, laporannya gagal dibuattt"
          body={
            (state.code && FAILURE_COPY[state.code]) ||
            'Ada masalah pas nulis laporannyaaa. Chat kamu ngga ikut disimpen lama kok, jadi coba unggah lagi yaaa.'
          }
          onDelete={remove}
        />
      )
    case 'deleted':
      return <Message title="Laporannya udah dihapusss" body="Laporan sama data chat kamu udah dihapus dari server yaaa." />
    case 'missing':
      return (
        <Message
          title="Laporannya ngga ketemuuu"
          body="Linknya mungkin salah, atau laporannya udah dihapus atau kedaluwarsaaa."
        />
      )
  }
}

function Message({ title, body, onDelete }: { title: string; body: string; onDelete?: () => void }) {
  return (
    <main id="utama" className="mx-auto max-w-xl px-5 py-16 text-center">
      <h1 className="font-serif text-3xl">{title}</h1>
      <p className="mt-3 text-pencil-soft">{body}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/mulai">Mulai lagii</ButtonLink>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="min-h-11 px-4 font-semibold text-ink-dark underline underline-offset-4"
          >
            Hapus data inii
          </button>
        )}
      </div>
    </main>
  )
}
