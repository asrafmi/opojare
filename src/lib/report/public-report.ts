import 'server-only'
import { canFakeUnlock, isPaymentEnabled, priceEnv } from '@/lib/env'
import { priceFor } from '@/lib/payments/pricing'
import type { ReportRow, SectionRow } from '@/lib/supabase/rows'
import { buildFillerBlocks, sentencesOf } from './filler'
import type { Block, PublicReport, PublicSection } from './types'

function wordsIn(blocks: Block[]): number {
  return blocks.reduce((sum, b) => sum + (b.type === 'quote' ? 0 : b.text.split(/\s+/).length), 0)
}

/**
 * Satu-satunya jalan laporan sampai ke browser. Bagian terkunci diganti teks pengisi buatan server;
 * teks aslinya tidak pernah masuk ke objek hasil.
 */
export function toPublicReport(report: ReportRow, sections: SectionRow[]): PublicReport {
  const freeSentences = sentencesOf(sections.filter((s) => s.is_free).flatMap((s) => s.blocks))
  const freeWords = sections.filter((s) => s.is_free).reduce((sum, s) => sum + wordsIn(s.blocks), 0)
  const allWords = sections.reduce((sum, s) => sum + wordsIn(s.blocks), 0)

  const publicSections = sections.map((s): PublicSection => {
    const locked = !s.is_free && !report.unlocked
    return {
      position: s.position,
      key: s.key,
      title: s.title,
      subtitle: s.subtitle,
      teaser: s.teaser,
      locked,
      blocks: locked
        ? buildFillerBlocks(s.blocks, freeSentences, report.filler_pool, `${report.public_id}:${s.position}`)
        : s.blocks,
    }
  })

  return {
    publicId: report.public_id,
    persona: report.persona,
    category: report.category,
    title: report.title,
    grade: report.grade,
    chatName: report.chat_name,
    me: report.me,
    messageCount: report.message_count,
    participants: report.participants,
    freePercent: report.unlocked || allWords === 0 ? 100 : Math.round((freeWords / allWords) * 100),
    unlocked: report.unlocked,
    canFakeUnlock: canFakeUnlock(),
    canPay: isPaymentEnabled(),
    price: priceFor(report.message_count, priceEnv()),
    expiresAt: report.expires_at,
    sections: publicSections,
    nextIdeas: report.next_ideas,
  }
}
