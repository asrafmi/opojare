import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'Pembayaran', robots: { index: false, follow: false } }

/** Buat pembeli yang baliknya ngga bawa kuki, misalnya pindah browser. */
export default function PaymentReturnPage() {
  return (
    <main id="utama" className="mx-auto max-w-xl px-5 py-16 text-center">
      <h1 className="font-serif text-3xl">Buka lagi link laporannyaaa</h1>
      <p className="mt-3 text-pencil-soft">
        Browser ini ngga nyimpen link laporan kamuu. Buka link yang tadi kamuu pakee, ya. Kalo pembayarannya masuk,
        rapornya otomatis udah kebukaaa.
      </p>
      <div className="mt-6">
        <ButtonLink href="/" variant="secondary">
          Balik ke beranda yukk
        </ButtonLink>
      </div>
    </main>
  )
}
