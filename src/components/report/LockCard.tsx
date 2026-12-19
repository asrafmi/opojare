'use client'

import { Button } from '@/components/ui/Button'
import type { Unlock } from './use-unlock'

interface Props {
  freePercent: number
  unlock: Unlock
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

function lockNote(price: number, mode: Unlock['mode']): string {
  if (mode === 'pay') {
    return `Sekali bayar Rp${price.toLocaleString('id-ID')} buat laporan iniii. Bayarnya lewat iPaymu yaaa.`
  }
  if (mode === 'fake') return 'Ini masih prototype, jadi dibuka tanpa bayarrr.'
  return 'Sekali bayar ajaa buat laporan iniii.'
}

function buttonLabel(unlock: Unlock, labels: { idle: string; unavailable: string }): string {
  if (unlock.mode === 'none') return labels.unavailable
  if (unlock.mode === 'fake' && unlock.isBusy) return 'Lagi dibuka...'
  return labels.idle
}

export function LockCard({ freePercent, price, unlock }: Props & { price: number }) {
  return (
    <div
      className="mb-10 rounded-card border-2 border-pen bg-paper p-5 text-center shadow-[4px_4px_0_var(--color-rule)]"
      id="buka-rapor"
    >
      <p className="font-hand text-3xl text-ink-dark">sisa rapornya masih dilipattt</p>
      <p className="mt-2 font-semibold">Kamuu udah baca {freePercent}% gratisss</p>
      <div
        className="mx-auto mt-2 h-3 max-w-xs rounded-full bg-rule-soft"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={freePercent}
        aria-label="Bagian laporan yang sudah terbuka"
      >
        <div className="h-3 rounded-full bg-pen" style={{ width: `${freePercent}%` }} />
      </div>
      <div className="mt-4">
        <Button type="button" onClick={unlock.unlock} disabled={unlock.mode === 'none' || unlock.isBusy}>
          <LockIcon />
          {buttonLabel(unlock, { idle: 'Buka rapor lengkapnyaa', unavailable: 'Pembayaran segera hadirr' })}
        </Button>
      </div>
      <p className="mt-2 text-sm text-pencil-soft">{lockNote(price, unlock.mode)}</p>
      {unlock.error && (
        <p role="alert" className="mt-2 text-ink-dark">
          {unlock.error}
        </p>
      )}
    </div>
  )
}

export function StickyUnlockBar({ freePercent, unlock }: Props) {
  function handleClick(): void {
    // Pesan gagal cuma ada di kartu gembok, jadi kartunya dibawa ke layar.
    document.getElementById('buka-rapor')?.scrollIntoView({ block: 'center' })
    unlock.unlock()
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-pen bg-paper p-3">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="text-sm font-semibold">Kamuu udah baca {freePercent}% gratisss</p>
        <Button
          type="button"
          className="shrink-0"
          onClick={handleClick}
          disabled={unlock.mode === 'none' || unlock.isBusy}
        >
          {buttonLabel(unlock, { idle: 'Lanjut bacaa', unavailable: 'Segera hadirr' })}
        </Button>
      </div>
    </div>
  )
}
