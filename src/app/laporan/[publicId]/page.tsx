import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ReportClient } from '@/components/report/ReportClient'

export const metadata: Metadata = {
  title: 'Laporan',
  robots: { index: false, follow: false },
}

async function Report({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params
  return <ReportClient publicId={publicId} />
}

export default function ReportPage({ params }: { params: Promise<{ publicId: string }> }) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-pencil-soft">Membuka laporan...</p>}>
      <Report params={params} />
    </Suspense>
  )
}
