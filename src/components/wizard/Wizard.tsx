'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { computeStats } from '@/lib/stats/compute-stats'
import { Wrapped } from '@/components/wrapped/Wrapped'
import { StepCategory } from './StepCategory'
import { StepConfirm } from './StepConfirm'
import { StepLanguage } from './StepLanguage'
import { StepNames } from './StepNames'
import { StepParticipants } from './StepParticipants'
import { StepUpload } from './StepUpload'
import { INITIAL_DATA, type StepProps, type WizardData } from './types'
import { useFinalChat } from './use-final-chat'

const STEPS = ['category', 'upload', 'participants', 'names', 'language', 'wrapped', 'confirm'] as const

export function Wizard() {
  const [data, setData] = useState<WizardData>(INITIAL_DATA)
  const [step, setStep] = useState(0)
  const final = useFinalChat(data)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  const stats = useMemo(() => (step === 5 && final ? computeStats(final.chat.messages) : null), [step, final])

  const props: StepProps = {
    data,
    update: (patch) => setData((d) => ({ ...d, ...patch })),
    next: () => setStep((s) => Math.min(STEPS.length - 1, s + 1)),
    back: () => setStep((s) => Math.max(0, s - 1)),
  }

  return (
    <main id="utama" className="mx-auto max-w-2xl px-5 py-8">
      <header className="mb-6 flex items-baseline justify-between gap-4">
        <Link href="/" className="font-serif text-xl">
          Opo Jare Liyane?
        </Link>
        <p className="text-sm text-pencil-soft" aria-live="polite">
          Langkah {step + 1} dari {STEPS.length}
        </p>
      </header>
      <div
        className="mb-6 h-2 rounded-full bg-rule-soft"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        aria-label="Kemajuan langkah"
      >
        <div
          className="h-2 rounded-full bg-pen transition-all"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      {step === 0 && <StepCategory {...props} />}
      {step === 1 && <StepUpload {...props} />}
      {step === 2 && <StepParticipants {...props} />}
      {step === 3 && <StepNames {...props} />}
      {step === 4 && <StepLanguage {...props} />}
      {step === 5 && stats && <Wrapped stats={stats} onDone={props.next} onBack={props.back} />}
      {step === 6 && <StepConfirm {...props} />}
    </main>
  )
}
