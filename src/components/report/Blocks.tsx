import { cn } from '@/lib/cn'
import type { Block } from '@/lib/report/types'

function Inline({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="stabilo">
            {part}
          </strong>
        ) : (
          <span key={i}>{part.replace(/\*\*/g, '')}</span>
        ),
      )}
    </>
  )
}

interface Props {
  blocks: Block[]
  persona: 'mas-topik' | 'mbak-gendis'
  /** Bagian terkunci: subjudul tetap tajam, isinya diburamkan dan disembunyikan dari pembaca layar. */
  locked?: boolean
}

export function Blocks({ blocks, persona, locked = false }: Props) {
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        if (locked && block.type !== 'h3') {
          return (
            <div key={i} aria-hidden="true" className="locked-blur">
              <Blocks blocks={[block]} persona={persona} />
            </div>
          )
        }
        if (block.type === 'h3') {
          return (
            <h3 key={i} className="flex flex-wrap items-center gap-3 pt-3 font-serif text-2xl">
              {block.text}
              {block.grade && (
                <span
                  aria-label={`Nilai ${block.grade}`}
                  className="inline-block -rotate-6 rounded-full border-2 border-ink px-2.5 font-hand text-2xl text-ink-dark"
                >
                  {block.grade}
                </span>
              )}
            </h3>
          )
        }
        if (block.type === 'quote') {
          return (
            <figure key={i} className="relative max-w-[92%] rounded-2xl rounded-tl-sm bg-rule-soft p-3">
              <figcaption className="text-xs font-bold text-pen-dark">{block.sender}</figcaption>
              <blockquote className="whitespace-pre-line">{block.text}</blockquote>
              {block.note && (
                <p
                  className={cn(
                    'mt-1 -rotate-2 font-hand text-2xl',
                    persona === 'mas-topik' ? 'text-ink-dark' : 'text-pen',
                  )}
                >
                  {block.note}
                </p>
              )}
            </figure>
          )
        }
        return (
          <p key={i} className="text-lg leading-8">
            <Inline text={block.text} />
          </p>
        )
      })}
    </div>
  )
}
