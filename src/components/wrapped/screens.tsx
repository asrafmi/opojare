import type { PersonStats, Snippet, WrappedStats } from '@/lib/stats/compute-stats'
import { formatDate, formatDay, formatMinutes, formatNumber } from './format'

const PALETTE = [
  'var(--color-pen)',
  'var(--color-ink)',
  'var(--color-pencil)',
  'var(--color-margin)',
  'var(--color-pencil-soft)',
  'var(--color-rule)',
]

function Heading({ title, note }: { title: string; note?: string }) {
  return (
    <header>
      <h2 className="font-serif text-3xl leading-tight">{title}</h2>
      {note && <p className="mt-1 font-hand text-2xl text-ink-dark">{note}</p>}
    </header>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-card border-2 border-rule bg-wash p-3">
      <dt className="text-sm text-pencil-soft">{label}</dt>
      <dd className="font-serif text-2xl">{value}</dd>
      {hint && <p className="text-xs text-pencil-soft">{hint}</p>}
    </div>
  )
}

function yearCells(year: number, perDay: Record<string, number>, max: number) {
  const first = new Date(Date.UTC(year, 0, 1))
  const offset = (first.getUTCDay() + 6) % 7
  const days = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000
  const cells: { key: string; count: number; level: number }[] = []
  for (let i = 0; i < offset; i++) cells.push({ key: `pad-${i}`, count: -1, level: 0 })
  for (let d = 0; d < days; d++) {
    const key = new Date(Date.UTC(year, 0, 1 + d)).toISOString().slice(0, 10)
    const count = perDay[key] ?? 0
    cells.push({ key, count, level: count === 0 ? 0 : Math.max(18, Math.round((count / max) * 100)) })
  }
  return cells
}

export function CalendarScreen({ stats }: { stats: WrappedStats }) {
  const firstYear = new Date(stats.firstTs).getUTCFullYear()
  const lastYear = new Date(stats.lastTs).getUTCFullYear()
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => lastYear - i)
  return (
    <div className="space-y-4">
      <Heading title="Hari demi hari" note="makin terang, makin ramaiii" />
      <p className="text-pencil-soft">
        Chat ini idup di {formatNumber(stats.activeDays)} hari dari rentang {formatNumber(stats.spanDays)} hariii. Hari
        paling ramaii: <strong>{formatDay(stats.busiestDay.date)}</strong>, sampe {formatNumber(stats.busiestDay.count)}{' '}
        pesan dalam sehariii.
      </p>
      <div className="max-h-[22rem] space-y-4 overflow-y-auto">
        {years.map((year) => (
          <figure key={year}>
            <figcaption className="text-sm font-bold">{year}</figcaption>
            <div className="overflow-x-auto pb-1" role="img" aria-label={`Peta kalender pesan tahun ${year}`}>
              <div className="grid grid-flow-col grid-rows-7 gap-0.5" style={{ gridAutoColumns: '0.7rem' }}>
                {yearCells(year, stats.perDay, stats.busiestDay.count || 1).map((c) =>
                  c.count < 0 ? (
                    <span key={c.key} className="size-[0.7rem]" />
                  ) : (
                    <span
                      key={c.key}
                      title={`${formatDay(c.key)}: ${c.count} pesan`}
                      className="size-[0.7rem] rounded-[2px] bg-rule-soft"
                      style={
                        c.level ? { background: `color-mix(in srgb, var(--color-pen) ${c.level}%, white)` } : undefined
                      }
                    />
                  ),
                )}
              </div>
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}

export function SpeakersScreen({ stats }: { stats: WrappedStats }) {
  const top = stats.people.slice(0, 6)
  const cumulative = top.reduce<number[]>((acc, p) => [...acc, (acc.at(-1) ?? 0) + p.share], [])
  const stops = top.map(
    (_, i) => `${PALETTE[i % PALETTE.length]} ${cumulative[i - 1] ?? 0}% ${Math.min(100, cumulative[i])}%`,
  )
  const covered = cumulative.at(-1) ?? 0
  if (covered < 100) stops.push(`var(--color-rule-soft) ${covered}% 100%`)
  const maxStarts = Math.max(1, ...stats.people.map((p) => p.starts))
  return (
    <div className="space-y-5">
      <Heading title="Siapa yang ngomong, siapa yang mulaiii" />
      <div className="flex flex-wrap items-center gap-6">
        <div
          role="img"
          aria-label={`Porsi pesan: ${top.map((p) => `${p.name} ${p.share} persen`).join(', ')}`}
          className="size-36 shrink-0 rounded-full"
          style={{ background: `conic-gradient(${stops.join(', ')})` }}
        >
          <div className="m-auto mt-9 size-[4.5rem] rounded-full bg-paper" />
        </div>
        <ul className="space-y-1">
          {top.map((p, i) => (
            <li key={p.name} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 rounded-sm"
                style={{ background: PALETTE[i % PALETTE.length] }}
              />
              <span className="font-semibold">{p.name}</span>
              <span className="text-pencil-soft">
                {p.share}% ({formatNumber(p.messages)})
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-bold">Siapa yang mulai ngobrol duluannn</h3>
        <p className="text-sm text-pencil-soft">Dianggap mulai kalo itu pesan pertama setelah jeda lebih dari 6 jam yaaa.</p>
        <ul className="mt-2 space-y-2">
          {stats.people.slice(0, 6).map((p) => (
            <li key={p.name} className="flex items-center gap-3">
              <span className="w-28 shrink-0 truncate text-sm font-semibold">{p.name}</span>
              <span className="h-4 rounded bg-pen" style={{ width: `${(p.starts / maxStarts) * 55}%` }} />
              <span className="text-sm">{formatNumber(p.starts)}x</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Podium({ people }: { people: PersonStats[] }) {
  const ranked = people
    .filter((p) => p.medianReplyMinutes !== null)
    .sort((a, b) => (a.medianReplyMinutes as number) - (b.medianReplyMinutes as number))
  return (
    <ol className="mt-2 grid gap-2 sm:grid-cols-3">
      {ranked.slice(0, 3).map((p, i) => (
        <li key={p.name} className="rounded-card border-2 border-rule p-3">
          <span className="font-hand text-2xl text-ink-dark">#{i + 1}</span>
          <p className="font-bold">{p.name}</p>
          <p className="text-sm text-pencil-soft">bales dalam {formatMinutes(p.medianReplyMinutes as number)}</p>
        </li>
      ))}
    </ol>
  )
}

export function RhythmScreen({ stats }: { stats: WrappedStats }) {
  const maxHour = Math.max(1, ...stats.hours)
  return (
    <div className="space-y-4">
      <Heading title="Ritme" />
      <div>
        <h3 className="font-bold">Paling cepet bales chat (median)</h3>
        <Podium people={stats.people} />
      </div>
      <dl className="grid gap-2 sm:grid-cols-3">
        <Stat
          label="Hari rekor"
          value={`${formatNumber(stats.busiestDay.count)} pesan`}
          hint={formatDay(stats.busiestDay.date)}
        />
        <Stat label="Streak terpanjang" value={`${stats.longestStreak.days} hari`} hint="berturut turut, nonstop" />
        <Stat
          label="Paling lama hening"
          value={`${stats.longestSilence.days} hari`}
          hint={
            stats.longestSilence.days
              ? `${formatDay(stats.longestSilence.from)} sampai ${formatDay(stats.longestSilence.to)}`
              : undefined
          }
        />
      </dl>
      <div>
        <h3 className="font-bold">Jam berapa chat ini paling idup</h3>
        <div role="img" aria-label="Jumlah pesan per jam dalam sehari" className="mt-2 flex h-24 items-end gap-0.5">
          {stats.hours.map((count, hour) => (
            <span
              key={hour}
              title={`Jam ${hour}: ${count} pesan`}
              className="flex-1 rounded-t bg-pen"
              style={{ height: `${Math.max(2, (count / maxHour) * 100)}%` }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-xs text-pencil-soft" aria-hidden="true">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>23</span>
        </div>
        <p className="mt-2 text-pencil-soft">{stats.afterTenShare}% pesan dikirim setelah jam 22, lagi pada begadaang yaaa.</p>
      </div>
    </div>
  )
}

export function LongestScreen({ stats }: { stats: WrappedStats }) {
  const withLongest = stats.people.filter((p) => p.longest).slice(0, 4)
  return (
    <div className="space-y-4">
      <Heading title="Pesan terpanjang" note="cuma buat kamuu, ngga ikut dibagiinnn" />
      <ul className="space-y-3">
        {withLongest.map((p) => (
          <li key={p.name} className="rounded-card bg-rule-soft p-3">
            <p className="text-sm font-bold">
              {p.name}{' '}
              <span className="font-normal text-pencil-soft">
                ({formatNumber(p.longest?.words ?? 0)} kata, {formatDate(p.longest?.ts ?? 0)})
              </span>
            </p>
            <p className="mt-1 line-clamp-6 whitespace-pre-line">{p.longest?.text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SnippetList({ items }: { items: Snippet[] }) {
  return (
    <ul className="space-y-3">
      {items.map((s) => (
        <li key={s.id} className="rounded-card bg-rule-soft p-3">
          <p className="text-sm font-bold">
            {s.sender} <span className="font-normal text-pencil-soft">{formatDate(s.ts)}</span>
          </p>
          <p className="mt-1 line-clamp-4 whitespace-pre-line">{s.text}</p>
        </li>
      ))}
    </ul>
  )
}

export function BeginningScreen({ stats }: { stats: WrappedStats }) {
  return (
    <div className="space-y-4">
      <Heading title="Awal mulaa" note="cuma buat kamuu, ngga ikut dibagiinnn" />
      <SnippetList items={stats.firstMessages} />
    </div>
  )
}

export function EndScreen({ stats }: { stats: WrappedStats }) {
  return (
    <div className="space-y-4">
      <Heading title="Akhir sementara" note="cuma buat kamuu, ngga ikut dibagiinnn" />
      <SnippetList items={stats.lastMessages} />
      {stats.silentSinceLastDays > 0 && (
        <p className="text-pencil-soft">
          Udah {formatNumber(stats.silentSinceLastDays)} hari sejak pesan terakhir ini nihhh.
        </p>
      )}
    </div>
  )
}

export function WordsScreen({ stats }: { stats: WrappedStats }) {
  return (
    <div className="space-y-4">
      <Heading title="Kata dan emoji khas" />
      <div>
        <h3 className="font-bold">Lima kata paling sering muncul</h3>
        <ol className="mt-2 flex flex-wrap gap-2">
          {stats.topWords.map((w, i) => (
            <li key={w} className="rounded-lg bg-highlight px-3 py-1 font-bold">
              {i + 1}. {w}
            </li>
          ))}
        </ol>
        <p className="mt-1 text-sm text-pencil-soft">Kata sambung sama tawa (yang, aja, wkwk) udah disaring yaaa.</p>
      </div>
      {stats.topEmoji.length > 0 && (
        <div>
          <h3 className="font-bold">Emoji teratas</h3>
          <ul className="mt-2 flex flex-wrap gap-3 text-3xl">
            {stats.topEmoji.map((e) => (
              <li key={e.emoji}>
                <span role="img" aria-label="emoji">
                  {e.emoji}
                </span>{' '}
                <span className="text-base text-pencil-soft">{formatNumber(e.count)}x</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h3 className="font-bold">Kata khas tiap orang</h3>
        <ul className="mt-2 space-y-1">
          {stats.people
            .slice(0, 6)
            .filter((p) => p.topWords.length > 0)
            .map((p) => (
              <li key={p.name}>
                <span className="font-semibold">{p.name}</span>: {p.topWords.join(', ')}
              </li>
            ))}
        </ul>
      </div>
    </div>
  )
}
