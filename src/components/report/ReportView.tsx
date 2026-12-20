'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { PersonaAvatar } from '@/components/ui/PersonaAvatar'
import { cn } from '@/lib/cn'
import type { PublicReport } from '@/lib/report/types'
import { Blocks } from './Blocks'
import { LockCard, StickyUnlockBar } from './LockCard'
import { PaymentStatus } from './PaymentStatus'
import { RedirectScreen } from './RedirectScreen'
import { usePaymentCheck } from './use-payment-check'
import { useUnlock } from './use-unlock'

const PERSONA_NAME = { 'mas-topik': 'Mas Topik', 'mbak-gendis': 'Mbak Gendis' } as const

interface Props {
  report: PublicReport
  isReturningFromPayment: boolean
  reload: () => Promise<void>
  onDelete: () => Promise<void>
}

export function ReportView({ report, isReturningFromPayment, reload, onDelete }: Props) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [copied, setCopied] = useState(false)
  const unlock = useUnlock(report, reload)
  const paymentCheck = usePaymentCheck({
    isReturning: isReturningFromPayment,
    isUnlocked: report.unlocked,
    refresh: reload,
  })
  const isPaid = report.canPay && report.unlocked
  const firstLocked = report.sections.find((s) => s.locked)
  const lastFree = firstLocked && report.sections[report.sections.indexOf(firstLocked) - 1]
  const intro = report.sections.find((s) => s.key === 'intro')
  const body = report.sections.filter((s) => s.key !== 'intro')

  async function copyLink(): Promise<void> {
    const { origin, pathname } = window.location
    await navigator.clipboard.writeText(origin + pathname)
    setCopied(true)
  }

  return (
    <div className="ruled margin-line">
      <main id="utama" className="mx-auto max-w-3xl px-5 pt-10 pb-32 pl-12 md:pl-24">
        <PaymentStatus {...paymentCheck} />
        <header>
          <div className="flex items-center gap-3">
            <PersonaAvatar persona={report.persona} size={48} />
            <p className="font-hand text-2xl text-pen">rapor dari {PERSONA_NAME[report.persona]}</p>
          </div>
          <div className="mt-2 flex flex-wrap items-start gap-4">
            <h1 className="min-w-0 flex-1 basis-72 font-serif text-3xl leading-tight md:text-5xl">{report.title}</h1>
            {report.grade && (
              <span
                aria-label={`Nilai keseluruhan ${report.grade}`}
                className="-rotate-6 rounded-full border-4 border-ink px-5 py-1 font-hand text-6xl text-ink"
              >
                {report.grade}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm text-pencil-soft">
            {report.chatName ? `${report.chatName}, ` : ''}
            {report.messageCount.toLocaleString('id-ID')} pesan, dibaca buat {report.me}
          </p>
        </header>

        {intro && (
          <section className={cn('mt-8', intro === lastFree && 'fade-end')} aria-label="Pembuka">
            <Blocks blocks={intro.blocks} persona={report.persona} />
          </section>
        )}

        {body.map((section) => (
          <section key={section.position} className="mt-12" aria-labelledby={`s-${section.position}`}>
            {section === firstLocked && (
              <LockCard freePercent={report.freePercent} price={report.price} unlock={unlock} />
            )}
            <h2 id={`s-${section.position}`} className="font-serif text-3xl">
              {section.title}
            </h2>
            {section.subtitle && <p className="mt-1 font-hand text-2xl text-pencil-soft">{section.subtitle}</p>}
            {section.locked ? (
              <div className="mt-4">
                <p className="sr-only">Bagian ini masih terkunci. Buka laporan lengkap buat baca.</p>
                <Blocks blocks={section.blocks} persona={report.persona} locked />
              </div>
            ) : (
              <div className={cn('mt-4', section === lastFree && 'fade-end')}>
                <Blocks blocks={section.blocks} persona={report.persona} />
              </div>
            )}
          </section>
        ))}

        {report.nextIdeas.length > 0 && (
          <aside className="mt-12 rounded-card border-2 border-pen bg-paper p-5" aria-labelledby="next-ideas">
            <h2 id="next-ideas" className="font-serif text-2xl">
              Laporan selanjutnyaa
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {report.nextIdeas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
          </aside>
        )}

        <footer className="mt-12 space-y-4 border-t-2 border-rule pt-6">
          <p className="text-sm text-pencil-soft">
            Laporan ini dibuat sama AI dari chat yang kamu unggahhh. Ini bukan konseling atau diagnosis yaaa. Disimpen
            sampai{' '}
            {new Date(report.expiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}{' '}
            yaaa.
          </p>
          {isConfirmingDelete && isPaid && (
            <p role="alert" className="text-ink-dark">
              Kalo dihapus, uang kamuu ngga bisa balik yaaa.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" type="button" onClick={() => void copyLink()}>
              {copied ? 'Linknya udah kesalinn' : 'Salin link laporannyaa'}
            </Button>
            <ButtonLink href="/mulai" variant="secondary">
              Coba chat lainn
            </ButtonLink>
            {isConfirmingDelete ? (
              <>
                <Button variant="danger" type="button" onClick={() => void onDelete()}>
                  Iya, hapus sekarangg
                </Button>
                <Button variant="ghost" type="button" onClick={() => setIsConfirmingDelete(false)}>
                  Batall
                </Button>
              </>
            ) : (
              <Button variant="danger" type="button" onClick={() => setIsConfirmingDelete(true)}>
                Hapus laporan inii
              </Button>
            )}
          </div>
          <p className="text-sm">
            <Link href="/privasi" className="text-pen-dark underline underline-offset-4">
              Kebijakan privasii
            </Link>
          </p>
        </footer>
      </main>
      {firstLocked && <StickyUnlockBar freePercent={report.freePercent} unlock={unlock} />}
      {unlock.isRedirecting && <RedirectScreen />}
    </div>
  )
}
