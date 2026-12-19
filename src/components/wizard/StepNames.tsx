'use client'

import { Button } from '@/components/ui/Button'
import { displayName, useFinalChat } from './use-final-chat'
import type { StepProps } from './types'

export function StepNames({ data, update, next, back }: StepProps) {
  const final = useFinalChat(data)
  if (!final) return null

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (data.me) next()
      }}
    >
      <h2 className="font-serif text-3xl">Rapiin namanya duluuu</h2>
      <p className="mt-2 text-pencil-soft">
        Ganti nama kontak atau emoji jadi nama panggilan, terus tandain yang mana kamuuu. Persona bakal manggil kalian
        pakai nama iniii.
      </p>

      <fieldset className="mt-5 space-y-3">
        <legend className="sr-only">Nama panggilan dan penanda &quot;ini aku&quot;</legend>
        {final.mergedNames.map((key) => (
          <div key={key} className="flex flex-wrap items-end gap-3 rounded-card border-2 border-rule p-3">
            <div className="min-w-0 flex-1 basis-48">
              <label htmlFor={`name-${key}`} className="text-sm font-semibold">
                Nama panggilan buat {key}
              </label>
              <input
                id={`name-${key}`}
                type="text"
                maxLength={40}
                value={data.rename[key] ?? key}
                onChange={(e) => update({ rename: { ...data.rename, [key]: e.target.value } })}
                className="mt-1 min-h-11 w-full rounded-lg border-2 border-rule px-3"
              />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
              <input
                type="radio"
                name="me"
                checked={data.me === key}
                onChange={() => update({ me: key })}
                className="size-5 accent-pen"
              />
              Ini akuu
            </label>
          </div>
        ))}
      </fieldset>

      {!data.me && (
        <p className="mt-3 text-sm text-pencil-soft">
          Tandain satu peserta sebagai &quot;ini aku&quot; duluu biar bisa lanjut yaaa.
        </p>
      )}
      {data.me && <p className="sr-only">Kamu: {displayName(data, data.me)}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="ghost" onClick={back} type="button">
          Kembalii
        </Button>
        <Button type="submit" disabled={!data.me}>
          Lanjutt
        </Button>
      </div>
    </form>
  )
}
