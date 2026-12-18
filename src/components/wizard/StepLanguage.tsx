'use client'

import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ReportLanguage } from '@/lib/types/chat'
import type { StepProps } from './types'

const OPTIONS: { id: ReportLanguage; label: string; hint: string }[] = [
  { id: 'id', label: 'Bahasa Indonesia', hint: 'Bawaan. Gaya bicara persona paling pas di sini.' },
  { id: 'en', label: 'English', hint: 'Laporan ditulis dalam bahasa Inggris.' },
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
        <legend className="font-serif text-3xl">Bahasa laporan</legend>
        <p className="mt-2 text-pencil-soft">Bahasa daerah menyusul nanti.</p>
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
          Kembali
        </Button>
        <Button type="submit">Lihat Chat Wrapped</Button>
      </div>
    </form>
  )
}
