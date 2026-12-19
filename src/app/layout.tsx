import type { Metadata, Viewport } from 'next'
import { Caveat, Figtree, Rubik_Mono_One, Young_Serif } from 'next/font/google'
import './globals.css'

const youngSerif = Young_Serif({ weight: '400', subsets: ['latin'], variable: '--font-young-serif' })
const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' })
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' })
const rubikMono = Rubik_Mono_One({ weight: '400', subsets: ['latin'], variable: '--font-rubik-mono' })

export const metadata: Metadata = {
  title: { default: 'Opo Jare Liyane? Apa kata mereka soal chat kamu?', template: '%s | Opo Jare Liyane?' },
  description: 'Unggah chat WhatsApp kamuu, terus Mas Topik atau Mbak Gendis bakal baca sampai habiss dan nulis rapornyaaa.',
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${youngSerif.variable} ${figtree.variable} ${caveat.variable} ${rubikMono.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
        >
          Loncat ke isi utama
        </a>
        {children}
      </body>
    </html>
  )
}
