import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ReportClient } from '@/components/report/ReportClient'

export const metadata: Metadata = {
  title: 'Laporan',
  robots: { index: false, follow: false },
}

interface Props {
  params: Promise<{ publicId: string }>
  searchParams: Promise<{ bayar?: string }>
}

async function Report({ params, searchParams }: Props) {
  const [{ publicId }, { bayar }] = await Promise.all([params, searchParams])
  return <ReportClient publicId={publicId} isReturningFromPayment={bayar === 'cek'} />
}

export default function ReportPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-pencil-soft">Membuka laporan...</p>}>
      <Report params={params} searchParams={searchParams} />
    </Suspense>
  )
}
