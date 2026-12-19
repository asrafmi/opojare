'use client'

import { useMemo } from 'react'
import { Button } from '@/components/ui/Button'
import { applyNameMap, summarizeParticipants } from '@/lib/parser/participants'
import { dateKey } from '@/lib/stats/compute-stats'
import type { StepProps } from './types'

export function StepParticipants({ data, update, next, back }: StepProps) {
  const parsed = data.parsed
  const raw = useMemo(() => (parsed ? summarizeParticipants(parsed.messages) : []), [parsed])
  const mergedCount = useMemo(
    () => (parsed ? summarizeParticipants(applyNameMap(parsed, data.merge).messages).length : 0),
    [parsed, data.merge],
  )
  if (!parsed) return null

  const targets = new Set(Object.values(data.merge))
  const humanCount = parsed.messages.filter((m) => m.kind !== 'system').length
  const range = parsed.messages.filter((m) => m.kind !== 'system')
  const from = range.length ? dateKey(range[0].ts) : ''
  const to = range.length ? dateKey(range[range.length - 1].ts) : ''

  function setMerge(name: string, target: string): void {
    const merge = { ...data.merge }
    if (target) merge[name] = target
    else delete merge[name]
    update({ merge, rename: {}, me: null })
  }

  return (
    <div>
      <h2 className="font-serif text-3xl">Cek pesertanya duluuu</h2>
      <p className="mt-2 text-pencil-soft">
        {parsed.chatName ? `${parsed.chatName}: ` : ''}
        {humanCount.toLocaleString('id-ID')} pesan, {from} sampai {to}. Ada {mergedCount} peserta yang kebacaa.
      </p>

      <div className="mt-5 overflow-x-auto rounded-card border-2 border-rule">
        <table className="w-full text-left">
          <caption className="sr-only">Daftar peserta dan jumlah pesan</caption>
          <thead className="bg-wash text-sm">
            <tr>
              <th scope="col" className="p-3">
                Nama
              </th>
              <th scope="col" className="p-3">
                Pesan
              </th>
              <th scope="col" className="p-3">
                Orang yang sama kayak
              </th>
            </tr>
          </thead>
          <tbody>
            {raw.map((p) => {
              const isTarget = targets.has(p.name)
              const options = raw.filter((o) => o.name !== p.name && !data.merge[o.name])
              return (
                <tr key={p.name} className="border-t border-rule">
                  <th scope="row" className="p-3 font-semibold">
                    {data.merge[p.name] ? <s>{p.name}</s> : p.name}
                  </th>
                  <td className="p-3">
                    {p.messages.toLocaleString('id-ID')} ({Math.round(p.share * 100)}%)
                  </td>
                  <td className="p-3">
                    <label className="sr-only" htmlFor={`merge-${p.name}`}>
                      Gabungkan {p.name} dengan
                    </label>
                    <select
                      id={`merge-${p.name}`}
                      className="min-h-11 w-full rounded-lg border-2 border-rule bg-paper px-2"
                      value={data.merge[p.name] ?? ''}
                      disabled={isTarget}
                      onChange={(e) => setMerge(p.name, e.target.value)}
                    >
                      <option value="">Orang yang beda</option>
                      {options.map((o) => (
                        <option key={o.name} value={o.name}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-pencil-soft">
        Satu orang punya dua nama atau nomorrr? Gabungin ajaa biar hitungannya benerrr. Nomor yang ngga ada di kontak udah
        disamarin jadi &quot;Nomor Misterius&quot;, gituuu.
      </p>

      {mergedCount < 2 && (
        <p role="alert" className="mt-4 rounded-lg border-2 border-ink-dark p-3 text-ink-dark">
          Chat ini cuma punya satu pengirim, jadi belum bisa dibacaaa. Pisahin lagi nama yang digabung, atau unggah chat yang
          lainn yaaa.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="ghost" onClick={back} type="button">
          Kembalii
        </Button>
        <Button onClick={next} disabled={mergedCount < 2} type="button">
          Lanjutt
        </Button>
      </div>
    </div>
  )
}
