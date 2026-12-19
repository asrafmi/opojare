import { useEffect, useState } from 'react'
import { startPayment, unlockWithoutPayment } from '@/lib/api-client'
import type { PublicReport } from '@/lib/report/types'

const PAY_FAILED_COPY = 'Halaman bayarnya belum bisa dibuka nihhh. Coba lagi bentar lagi yaaa.'
const FAKE_FAILED_COPY = 'Belum bisa dibuka nihhh. Coba lagi bentar lagi yaaa.'

export type Unlock = ReturnType<typeof useUnlock>

export function useUnlock(report: PublicReport, onUnlocked: () => Promise<void>) {
  const mode = report.canPay ? 'pay' : report.canFakeUnlock ? 'fake' : 'none'
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Tombol back dari halaman bayar bisa memulihkan halaman lama lengkap dengan layar peralihannya.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setIsBusy(false)
    }
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  function fail(message: string): void {
    setError(message)
    setIsBusy(false)
  }

  async function pay(): Promise<void> {
    try {
      const { data, error } = await startPayment(report.publicId)
      if (data) window.location.assign(data.url)
      else fail(error?.message ?? PAY_FAILED_COPY)
    } catch {
      fail(PAY_FAILED_COPY)
    }
  }

  async function fakeUnlock(): Promise<void> {
    try {
      const { data } = await unlockWithoutPayment(report.publicId)
      if (!data) return fail(FAKE_FAILED_COPY)
      await onUnlocked()
    } catch {
      fail(FAKE_FAILED_COPY)
    }
  }

  function unlock(): void {
    setIsBusy(true)
    setError(null)
    void (mode === 'pay' ? pay() : fakeUnlock())
  }

  return { mode, isBusy, isRedirecting: mode === 'pay' && isBusy, error, unlock }
}
