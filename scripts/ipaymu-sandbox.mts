// Uji sandbox iPaymu (docs/payment-ipaymu.md Tahap 1). Data pembeli dan kredensial tidak pernah dicetak.
// Jalankan dengan `tsx --conditions=react-server`; tanpa argumen untuk melihat perintahnya.
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { ipaymuEnv } from '@/lib/env'
import { httpRequest } from '@/lib/http'
import { ipaymuTimestamp, signCallback, signPost } from '@/lib/payments/ipaymu'
import { loadEnvLocal } from './load-env.mjs'

loadEnvLocal()

const PORT = 3218
const SANDBOX_URL = 'https://sandbox.ipaymu.com/api/v2'
const SECRET_KEYS = /^(buyer_?(name|email|phone)|merchant(_name)?|sender|receiver|va)$/i

const { baseUrl, va, apiKey, publicUrl } = ipaymuEnv()
if (baseUrl !== SANDBOX_URL) throw new Error('Skrip ini hanya untuk sandbox')

function redact(value: unknown): string {
  const text = JSON.stringify(value, (key, v) => (SECRET_KEYS.test(key) && v ? '[disensor]' : v), 2) ?? ''
  return text.replaceAll(va, '<VA>').replaceAll(apiKey, '<API_KEY>')
}

async function call(path: string, payload: object): Promise<void> {
  const body = JSON.stringify(payload)
  const res = await httpRequest({
    url: `${baseUrl}${path}`,
    method: 'POST',
    headers: {
      Accept: 'application/json',
      va,
      signature: signPost({ va, apiKey, body }),
      timestamp: ipaymuTimestamp(new Date()),
    },
    body,
  })
  console.info(`HTTP ${res.status}\n${redact(typeof res.body === 'string' ? res.body.slice(0, 500) : res.body)}`)
}

function listen(): void {
  createServer((req, res) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
      const raw = Buffer.concat(chunks).toString('utf8')
      const type = req.headers['content-type'] ?? ''
      let payload: Record<string, unknown> = {}
      try {
        if (raw) payload = type.includes('json') ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw))
      } catch {
        console.warn('Body tidak bisa dibaca')
      }
      console.info(`\n${req.method} ${url.pathname} ${type}`)
      console.info(`query: ${redact(Object.fromEntries(url.searchParams))}`)
      if (raw) console.info(`body: ${redact(payload)}`)
      const header = req.headers['x-signature']
      if (header) console.info(`X-Signature cocok: ${header === signCallback(payload, va)}`)
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end('diterima')
    })
  }).listen(PORT, () => console.info(`Menunggu di http://localhost:${PORT}`))
}

async function create(extraJson?: string): Promise<void> {
  // iPaymu menolak localhost untuk ketiga URL, juga di sandbox.
  if (!publicUrl) throw new Error('Isi PUBLIC_URL dengan URL publik (bukan tunnel)')
  const referenceId = `spike-${randomBytes(9).toString('base64url')}`
  console.info(`referenceId: ${referenceId}`)
  await call('/payment', {
    product: ['Rapor Opo Jare Liyane, 19 Des 2026'],
    qty: ['1'],
    price: ['29000'],
    returnUrl: `${publicUrl}/bayar/kembali`,
    cancelUrl: `${publicUrl}/bayar/batal`,
    notifyUrl: `${publicUrl}/api/payments/ipaymu/notify`,
    referenceId,
    expired: 1,
    feeDirection: 'MERCHANT',
    ...(extraJson && JSON.parse(extraJson)),
  })
}

const [command, argument] = process.argv.slice(2)
if (command === 'create') await create(argument)
else if (command === 'check' && argument) await call('/transaction', { transactionId: argument })
else if (command === 'listen') listen()
else console.info('Pakai: create [json field tambahan] | check <transactionId> | listen')
