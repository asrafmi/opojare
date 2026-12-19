'use client'

import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ReportLanguage } from '@/lib/types/chat'
import type { StepProps } from './types'

const OPTIONS: { id: ReportLanguage; label: string; hint: string }[] = [
  { id: 'id', label: 'Bahasa Indonesia', hint: 'Pilihan bawaannn. Gaya ngomong persona paling pas di siniii.' },
  { id: 'en', label: 'English', hint: 'Laporannya ditulis pakai bahasa Inggrisss.' },
]

export function StepLanguage({ data, update, next, back }: StepProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        next()
      }}
    >
      <fieldset>
        <legend className="font-serif text-3xl">Laporannya pakai bahasa apaaa?</legend>
        <p className="mt-2 text-pencil-soft">Bahasa daerah nyusul nanti yaaa.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {OPTIONS.map((o) => (
            <label
              key={o.id}
              className={cn(
                'flex min-h-11 cursor-pointer flex-col rounded-card border-2 p-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pen',
                data.language === o.id ? 'border-pen bg-wash' : 'border-rule hover:border-pen/60',
              )}
            >
              <input
                type="radio"
                name="language"
                checked={data.language === o.id}
                onChange={() => update({ language: o.id })}
                className="sr-only"
              />
              <span className="text-lg font-bold">{o.label}</span>
              <span className="text-sm text-pencil-soft">{o.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="ghost" onClick={back} type="button">
          Kembalii
        </Button>
        <Button type="submit">Lihat Chat Wrapped yukk</Button>
      </div>
    </form>
  )
}
