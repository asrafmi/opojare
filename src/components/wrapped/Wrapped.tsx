'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { WrappedStats } from '@/lib/stats/compute-stats'
import {
  BeginningScreen,
  CalendarScreen,
  EndScreen,
  LongestScreen,
  RhythmScreen,
  SpeakersScreen,
  WordsScreen,
} from './screens'

const SCREENS = [
  { id: 'kalender', label: 'Hari demi hari', Component: CalendarScreen },
  { id: 'siapa', label: 'Siapa ngomong', Component: SpeakersScreen },
  { id: 'ritme', label: 'Ritme', Component: RhythmScreen },
  { id: 'terpanjang', label: 'Pesan terpanjang', Component: LongestScreen },
  { id: 'awal', label: 'Awal mula', Component: BeginningScreen },
  { id: 'akhir', label: 'Akhir sementara', Component: EndScreen },
  { id: 'kata', label: 'Kata dan emoji', Component: WordsScreen },
]

export function Wrapped({ stats, onDone, onBack }: { stats: WrappedStats; onDone: () => void; onBack: () => void }) {
  const [index, setIndex] = useState(0)
  const { Component, label } = SCREENS[index]
  const isLast = index === SCREENS.length - 1

  return (
    <section aria-labelledby="wrapped-title">
      <p className="font-hand text-2xl text-ink-dark">Chat Wrapped, gratisss</p>
      <h2 id="wrapped-title" className="sr-only">
        Chat Wrapped
      </h2>

      <div
        className="mt-2 rounded-card border-2 border-pen bg-paper p-5 shadow-[4px_4px_0_var(--color-rule)]"
        aria-live="polite"
      >
        <p className="mb-3 text-sm text-pencil-soft">
          Layar {index + 1} dari {SCREENS.length}: {label}
        </p>
        <Component stats={stats} />
      </div>

      <ol className="mt-4 flex justify-center gap-2" aria-label="Pilih layar">
        {SCREENS.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Layar ${i + 1}: ${s.label}`}
              aria-current={i === index ? 'step' : undefined}
              className="flex size-11 cursor-pointer items-center justify-center"
            >
              <span className={cn('size-3 rounded-full border-2 border-pen', i === index && 'bg-pen')} />
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap justify-between gap-3">
        <Button variant="ghost" type="button" onClick={index === 0 ? onBack : () => setIndex(index - 1)}>
          {index === 0 ? 'Kembalii' : 'Sebelumnyaa'}
        </Button>
        {isLast ? (
          <Button type="button" onClick={onDone}>
            Lihat laporannyaa
          </Button>
        ) : (
          <Button type="button" onClick={() => setIndex(index + 1)}>
            Berikutnyaa
          </Button>
        )}
      </div>
    </section>
  )
}
