'use client'

import { Button } from '@/components/ui/Button'
import { PersonaAvatar } from '@/components/ui/PersonaAvatar'
import { cn } from '@/lib/cn'
import { CATEGORIES, ENABLED_CATEGORY_IDS, type StepProps } from './types'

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
        <legend className="font-serif text-3xl">Chat apa nihh yang mau dibacaaa?</legend>
        <p className="mt-2 text-pencil-soft">Pilihan kamuu bakal nentuin persona yang baca dan cara chatnya dibedahhh.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.filter((c) => ENABLED_CATEGORY_IDS.includes(c.id)).map((c) => {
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
                    <span className="mt-2 text-sm font-semibold text-pen-dark">Dibacain sama {c.persona} yaaa</span>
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
          <span>Aku udah 18 tahun atau lebihhh.</span>
        </label>
      )}

      <div className="mt-6">
        <Button type="submit" disabled={!canContinue}>
          Lanjutt
        </Button>
      </div>
    </form>
  )
}
