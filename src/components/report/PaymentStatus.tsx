'use client'

import { Button } from '@/components/ui/Button'
import type { PaymentCheck } from './use-payment-check'

const COPY = {
  checking: 'Pembayarannya lagi dicek duluu yaaa. Kalo belum jadi bayar, tombol bukanya masih bisa dipakee kokk.',
  timeout: 'Pembayarannya belum kebaca nihh. Kalo udah bayar, tunggu bentar terus cek lagi yaaa.',
  done: 'Yeayy, pembayarannya masuk dan rapornya udah kebukaaa.',
}

export function PaymentStatus({ status, retry }: PaymentCheck) {
  if (status === 'idle') return null
  return (
    <div role="status" className="mb-8 rounded-card border-2 border-pen bg-paper p-4 text-center">
      <p className="font-semibold">{COPY[status]}</p>
      {status === 'timeout' && (
        <Button type="button" variant="secondary" className="mt-3" onClick={retry}>
          Cek lagii
        </Button>
      )}
    </div>
  )
}
