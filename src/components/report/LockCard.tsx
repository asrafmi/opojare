'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { PublicReport } from '@/lib/report/types'

interface Props {
  report: PublicReport
  onUnlocked: () => Promise<void>
}

function useUnlock({ report, onUnlocked }: Props) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function unlock(): Promise<void> {
    setIsBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/reports/${report.publicId}/unlock`, { method: 'POST' })
      if (!res.ok) throw new Error('Belum bisa dibuka nihh. Coba lagi bentar lagi yaaa.')
      await onUnlocked()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Belum bisa dibuka nihhh.')
      setIsBusy(false)
    }
  }
  return { isBusy, error, unlock }
}

export function LockCard(props: Props) {
  const { report } = props
  const { isBusy, error, unlock } = useUnlock(props)
  return (
    <div
      className="mb-10 rounded-card border-2 border-pen bg-paper p-5 text-center shadow-[4px_4px_0_var(--color-rule)]"
      id="buka-rapor"
    >
      <p className="font-hand text-3xl text-ink-dark">sisa rapornya masih dilipattt</p>
      <p className="mt-2 font-semibold">Kamuu udah baca {report.freePercent}% gratisss</p>
      <div
        className="mx-auto mt-2 h-3 max-w-xs rounded-full bg-rule-soft"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={report.freePercent}
        aria-label="Bagian laporan yang sudah terbuka"
      >
        <div className="h-3 rounded-full bg-pen" style={{ width: `${report.freePercent}%` }} />
      </div>
      <div className="mt-4">
        {report.canFakeUnlock ? (
          <Button type="button" onClick={() => void unlock()} disabled={isBusy}>
            {isBusy ? 'Lagi dibuka...' : 'Buka rapor lengkapnyaa'}
          </Button>
        ) : (
          <Button type="button" disabled>
            Pembayaran segera hadirr
          </Button>
        )}
      </div>
      <p className="mt-2 text-sm text-pencil-soft">
        {report.canFakeUnlock ? 'Ini masih prototype, jadi dibuka tanpa bayarrr.' : 'Sekali bayar ajaa buat laporan iniii.'}
      </p>
      {error && (
        <p role="alert" className="mt-2 text-ink-dark">
          {error}
        </p>
      )}
    </div>
  )
}

export function StickyUnlockBar(props: Props) {
  const { report } = props
  const { isBusy, unlock } = useUnlock(props)
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-pen bg-paper p-3">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="text-sm font-semibold">Kamuu udah baca {report.freePercent}% gratisss</p>
        {report.canFakeUnlock ? (
          <Button type="button" onClick={() => void unlock()} disabled={isBusy}>
            {isBusy ? 'Lagi dibuka...' : 'Lanjut bacaa'}
          </Button>
        ) : (
          <Button type="button" disabled>
            Segera hadirr
          </Button>
        )}
      </div>
    </div>
  )
}
