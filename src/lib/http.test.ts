import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { httpRequest } from './http'

let server: Server
let base: string

beforeAll(async () => {
  server = createServer((req, res) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      if (req.url === '/html') return res.writeHead(404).end('<h1>ngga ada</h1>')
      res.writeHead(req.url === '/gagal' ? 400 : 200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ type: req.headers['content-type'], body: Buffer.concat(chunks).toString() }))
    })
  })
  await new Promise<void>((done) => server.listen(0, done))
  base = `http://localhost:${(server.address() as AddressInfo).port}`
})

afterAll(() => {
  server.close()
})

describe('httpRequest', () => {
  it('mengirim body string persis apa adanya sebagai JSON', async () => {
    const body = '{"b":1,"a":"x/y"}'
    const res = await httpRequest({ url: `${base}/`, method: 'POST', body })
    expect(res.body).toEqual({ type: 'application/json', body })
  })

  it('mengembalikan status gagal tanpa melempar error', async () => {
    const res = await httpRequest({ url: `${base}/gagal`, method: 'POST', body: { a: 1 } })
    expect(res).toMatchObject({ status: 400, ok: false, body: { body: '{"a":1}' } })
  })

  it('mengembalikan teks mentah kalau respons bukan JSON', async () => {
    const res = await httpRequest({ url: `${base}/html` })
    expect(res).toMatchObject({ status: 404, ok: false, body: '<h1>ngga ada</h1>' })
  })
})
