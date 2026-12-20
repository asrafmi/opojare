// Uji alur penuh terhadap server yang berjalan (pnpm start) dan Supabase sungguhan, dengan fixture sintetis.
// Memakai: BASE_URL=http://localhost:3100 pnpm e2e [office-group|couple]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { createClient } from '@supabase/supabase-js'
import { toWireMessages } from '../src/lib/parser/participants'
import { parseChatText } from '../src/lib/parser/parse-chat'
import { maskChat } from '../src/lib/privacy/mask'
import type { CreateReportPayload } from '../src/lib/types/chat'
import { loadEnvLocal } from './load-env.mjs'

loadEnvLocal()
const base = process.env.BASE_URL ?? 'http://localhost:3100'
const name = process.argv[2] ?? 'office-group'
const check = (ok: boolean, label: string): void => {
  console.log(`${ok ? 'OK  ' : 'GAGAL'} ${label}`)
  if (!ok) process.exitCode = 1
}

const parsed = maskChat(
  parseChatText(readFileSync(join('fixtures', `${name}.txt`), 'utf8'), name === 'couple' ? null : 'Tim Kerja Keras'),
)
const { participants, wire } = toWireMessages(parsed.messages)
const payload: CreateReportPayload = {
  category: name === 'couple' ? 'romantis' : 'kerja',
  persona: name === 'couple' ? 'mbak-gendis' : 'mas-topik',
  language: 'id',
  ageConfirmed: name === 'couple',
  chatName: parsed.chatName,
  me: name === 'couple' ? 'Laras' : 'Dimas',
  participants,
  messages: wire,
}

const post = await fetch(`${base}/api/reports`, { method: 'POST', body: JSON.stringify(payload) })
const created = (await post.json()) as { data?: { publicId: string } }
check(post.status === 201 && !!created.data, `POST /api/reports (${post.status})`)
const publicId = created.data?.publicId ?? ''
check(publicId.length >= 32, `public id panjang (${publicId.length} karakter)`)

let status = ''
for (let i = 0; i < 120 && status !== 'done' && status !== 'failed'; i++) {
  await new Promise((r) => setTimeout(r, 4000))
  const s = (await (await fetch(`${base}/api/reports/${publicId}/status`)).json()) as {
    data: { status: string; stage: string; progress: number; errorCode: string | null }
  }
  status = s.data.status
  console.log(`  status=${status} ${s.data.progress}% ${s.data.stage ?? ''}`)
  if (status === 'failed') console.log('  error:', s.data.errorCode)
}
check(status === 'done', 'laporan selesai')

const res = await fetch(`${base}/api/reports/${publicId}`)
const body = await res.text()
const report = JSON.parse(body).data as {
  sections: { key: string; locked: boolean; blocks: unknown[] }[]
  freePercent: number
}
check(
  res.status === 200 && res.headers.get('x-robots-tag')?.includes('noindex') === true,
  'GET laporan dengan header noindex',
)
const locked = report.sections.filter((s) => s.locked)
check(
  locked.length > 0 && report.freePercent > 0 && report.freePercent < 100,
  `ada ${locked.length} bagian terkunci, gratis ${report.freePercent}%`,
)

const db = createClient(process.env.SUPABASE_URL as string, process.env.SUPABASE_SECRET_KEY as string, {
  auth: { persistSession: false },
})
const { data: row } = await db.from('reports').select('id, expires_at').eq('public_id', publicId).single()
const { data: sections } = await db.from('report_sections').select('key, is_free, blocks').eq('report_id', row?.id)
const lockedReal = (sections ?? [])
  .filter((s) => !s.is_free)
  .flatMap((s) => (s.blocks as { type: string; text: string }[]).filter((b) => b.type === 'p').map((b) => b.text))
const leaked = lockedReal.filter((text) => text.length > 40 && body.includes(text.slice(0, 40)))
check(
  lockedReal.length > 0 && leaked.length === 0,
  `teks asli bagian terkunci tidak ada di response (${lockedReal.length} paragraf dicek)`,
)

const { data: chat } = await db.from('report_chats').select('expires_at').eq('report_id', row?.id).single()
const hours = (new Date(chat?.expires_at ?? 0).getTime() - Date.now()) / 3_600_000
check(hours > 20 && hours < 25, `teks chat kedaluwarsa dalam ${hours.toFixed(1)} jam`)

// Cek pembayaran cuma jalan kalau server menyala dengan PAYMENT_ENABLED=true dan kunci sandbox iPaymu.
const pay = await fetch(`${base}/api/reports/${publicId}/pay`, { method: 'POST' })
if (pay.status === 403) console.log('LEWAT cek pembayaran: PAYMENT_ENABLED bukan true')
else {
  check(pay.ok && !!pay.headers.get('set-cookie')?.includes('HttpOnly'), `mulai bayar di sandbox (${pay.status})`)
  const { data: order } = await db.from('orders').select('ref').eq('report_id', row?.id).single()
  const notify = await fetch(`${base}/api/payments/ipaymu/notify`, {
    method: 'POST',
    body: new URLSearchParams({ reference_id: order?.ref ?? '', trx_id: '999999999', status: 'berhasil' }),
  })
  const still = await (await fetch(`${base}/api/reports/${publicId}`)).text()
  check(
    notify.ok && JSON.parse(still).data.unlocked === false && lockedReal.every((t) => !still.includes(t)),
    'callback palsu ngga membuka laporan dan teks terkunci tetap ngga bocor',
  )
  // Sebelum laporan dihapus, karena sesudahnya order ngga bisa dicari lewat report_id.
  await db.from('orders').delete().eq('report_id', row?.id)
}

const unlock = await fetch(`${base}/api/reports/${publicId}/unlock`, { method: 'POST' })
const after = (await (await fetch(`${base}/api/reports/${publicId}`)).json()) as {
  data: { sections: { locked: boolean }[]; unlocked: boolean }
}
check(
  unlock.ok && after.data.unlocked && after.data.sections.every((s) => !s.locked),
  'buka kunci membuka semua bagian',
)

const bad = await fetch(`${base}/api/reports/abc`)
check(bad.status === 404, 'id tidak sah ditolak 404')

const del = await fetch(`${base}/api/reports/${publicId}`, { method: 'DELETE' })
const gone = await fetch(`${base}/api/reports/${publicId}`)
const { count } = await db.from('report_chats').select('*', { count: 'exact', head: true }).eq('report_id', row?.id)
const { count: secCount } = await db
  .from('report_sections')
  .select('*', { count: 'exact', head: true })
  .eq('report_id', row?.id)
check(del.ok && gone.status === 404 && count === 0 && secCount === 0, 'hapus laporan membersihkan chat dan bagian')

const { data: calls } = await db
  .from('llm_calls')
  .select('stage, input_tokens, output_tokens')
  .is('report_id', null)
  .order('id', { ascending: false })
  .limit(3)
check((calls ?? []).length > 0, 'log biaya token tetap ada setelah laporan dihapus')
