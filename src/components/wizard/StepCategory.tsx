'use client'

import { Button } from '@/components/ui/Button'
import { PersonaAvatar } from '@/components/ui/PersonaAvatar'
import { cn } from '@/lib/cn'
import { CATEGORIES, type StepProps } from './types'

export function StepCategory({ data, update, next }: StepProps) {
  const isRomantic = data.category === 'romantis'
  const canContinue = data.category !== null && (!isRomantic || data.ageConfirmed)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (canContinue) next()
      }}
    >
      <fieldset>
        <legend className="font-serif text-3xl">Chat apa yang mau dibaca?</legend>
        <p className="mt-2 text-pencil-soft">Pilihanmu menentukan persona yang membaca dan cara chatnya dibedah.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((c) => {
            const selected = data.category === c.id
            return (
              <label
                key={c.id}
                className={cn(
                  'flex min-h-11 cursor-pointer flex-col rounded-card border-2 p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pen',
                  selected ? 'border-pen bg-wash' : 'border-rule hover:border-pen/60',
                )}
              >
                <input
                  type="radio"
                  name="category"
                  value={c.id}
                  checked={selected}
                  onChange={() => update({ category: c.id, ageConfirmed: false, persona: null })}
                  className="sr-only"
                />
                <span className="flex items-center gap-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-lg font-bold">{c.label}</span>
                    <span className="text-sm text-pencil-soft">{c.hint}</span>
                    <span className="mt-2 text-sm font-semibold text-pen-dark">Dibaca oleh {c.persona}</span>
                  </span>
                  <PersonaAvatar persona={c.personaId} size={56} />
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {isRomantic && (
        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-card border-2 border-rule p-4">
          <input
            type="checkbox"
            checked={data.ageConfirmed}
            onChange={(e) => update({ ageConfirmed: e.target.checked })}
            className="mt-1 size-5 accent-pen"
          />
          <span>Saya berusia 18 tahun atau lebih.</span>
        </label>
      )}

      <div className="mt-6">
        <Button type="submit" disabled={!canContinue}>
          Lanjut
        </Button>
      </div>
    </form>
  )
}
