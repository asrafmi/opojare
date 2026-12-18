'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { PersonaAvatar } from '@/components/ui/PersonaAvatar'
import { cn } from '@/lib/cn'
import { toWireMessages } from '@/lib/parser/participants'
import { defaultPersonaFor, PERSONAS } from '@/lib/personas'
import type { CreateReportPayload, PersonaId } from '@/lib/types/chat'
import { displayName, useFinalChat } from './use-final-chat'
import type { StepProps } from './types'

export function StepConfirm({ data, update, back }: StepProps) {
  const router = useRouter()
  const final = useFinalChat(data)
  const [hasConsent, setHasConsent] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (!final || !data.category || !data.me || !data.parsed) return null

  const isGroup = final.mergedNames.length > 2
  const fallback = isGroup ? 'mas-topik' : defaultPersonaFor(data.category)
  const persona: PersonaId = data.persona && !(isGroup && data.persona === 'mbak-gendis') ? data.persona : fallback
  const me = displayName(data, data.me)

  async function submit(): Promise<void> {
    if (!data.category || !data.parsed) return
    setError(null)
    setIsSending(true)
    const { participants, wire } = toWireMessages((final as NonNullable<typeof final>).chat.messages)
    const payload: CreateReportPayload = {
      category: data.category,
      persona,
      language: data.language,
      ageConfirmed: data.ageConfirmed,
      chatName: data.parsed.chatName,
      me,
      participants,
      messages: wire,
    }
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json()) as { data?: { publicId: string }; error?: { message: string } }
      if (!res.ok || !json.data)
        throw new Error(json.error?.message ?? 'Laporan belum bisa dibuat. Coba lagi sebentar lagi.')
      router.push(`/laporan/${json.data.publicId}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Laporan belum bisa dibuat. Coba lagi sebentar lagi.')
      setIsSending(false)
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (hasConsent && !isSending) void submit()
      }}
    >
      <fieldset>
        <legend className="font-serif text-3xl">Siapa yang menulis rapornya?</legend>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {Object.values(PERSONAS).map((p) => {
            const disabled = p.id === 'mbak-gendis' && isGroup
            return (
              <label
                key={p.id}
                className={cn(
                  'flex min-h-11 flex-col rounded-card border-2 p-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pen',
                  disabled ? 'cursor-not-allowed border-rule opacity-60' : 'cursor-pointer',
                  persona === p.id ? 'border-pen bg-wash' : 'border-rule',
                )}
              >
                <input
                  type="radio"
                  name="persona"
                  disabled={disabled}
                  checked={persona === p.id}
                  onChange={() => update({ persona: p.id })}
                  className="sr-only"
                />
                <span className="flex items-center gap-3">
                  <PersonaAvatar persona={p.id} size={48} className={disabled ? 'grayscale' : undefined} />
                  <span className="text-lg font-bold">{p.name}</span>
                </span>
                <span className="mt-2 text-sm text-pencil-soft">{p.tagline}</span>
                {disabled && <span className="mt-1 text-sm font-semibold text-ink-dark">Hanya untuk chat berdua.</span>}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-5 rounded-card border-2 border-rule bg-wash p-4 text-pencil-soft">
        <p>
          <strong className="text-pencil">
            {final.chat.messages.filter((m) => m.kind !== 'system').length.toLocaleString('id-ID')} pesan
          </strong>{' '}
          dari {final.mergedNames.length} peserta akan dibaca. Kamu: <strong className="text-pencil">{me}</strong>.
        </p>
        <p className="mt-2">
          Versi prototype ini belum memakai pembayaran dan email. Setelah laporan dibuat, simpan link-nya: tanpa akun,
          link itulah kuncinya.
        </p>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-card border-2 border-rule p-4">
        <input
          type="checkbox"
          checked={hasConsent}
          onChange={(e) => setHasConsent(e.target.checked)}
          className="mt-1 size-5 accent-pen"
        />
        <span>
          Saya adalah peserta chat ini dan boleh mengunggahnya. Saya paham teks chat (nomor HP sudah disamarkan) dikirim
          ke server dan penyedia model AI untuk ditulis jadi laporan.
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border-2 border-ink-dark p-3 text-ink-dark">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="ghost" type="button" onClick={back} disabled={isSending}>
          Kembali
        </Button>
        <Button type="submit" disabled={!hasConsent || isSending}>
          {isSending ? 'Mengirim chat...' : 'Buat laporan'}
        </Button>
      </div>
    </form>
  )
}
