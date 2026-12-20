import { useEffect, useState } from 'react'

const POLL_MS = 3000
const MAX_CHECKS = 20

export interface PaymentCheck {
  status: 'idle' | 'checking' | 'timeout' | 'done'
  retry: () => void
}

interface Input {
  isReturning: boolean
  isUnlocked: boolean
  refresh: () => Promise<void>
}

/** Setelah balik dari halaman bayar: muat ulang laporan sampai callback membukanya. */
export function usePaymentCheck({ isReturning, isUnlocked, refresh }: Input): PaymentCheck {
  const [checks, setChecks] = useState(0)

  function currentStatus(): PaymentCheck['status'] {
    if (!isReturning) return 'idle'
    if (isUnlocked) return 'done'
    return checks < MAX_CHECKS ? 'checking' : 'timeout'
  }
  const status = currentStatus()

  useEffect(() => {
    if (status !== 'checking') return
    const timer = setTimeout(() => {
      // Gagal sekali ngga apa apa, percobaan berikutnya yang mengulang.
      void refresh()
        .catch(() => undefined)
        .finally(() => setChecks((n) => n + 1))
    }, POLL_MS)
    return () => clearTimeout(timer)
  }, [status, checks, refresh])

  // Buang `?bayar=cek` supaya muat ulang ngga memunculkan pesan ini lagi.
  useEffect(() => {
    if (status === 'done') window.history.replaceState(null, '', window.location.pathname)
  }, [status])

  return { status, retry: () => setChecks(0) }
}
