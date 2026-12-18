import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { LlmJsonError, parseLlmJson } from './json'

const schema = z.object({ title: z.string(), n: z.number() })

describe('parseLlmJson', () => {
  it('membaca JSON di dalam pagar kode dan teks pembuka', () => {
    const text = 'Ini hasilnya:\n```json\n{"title":"Halo","n":2}\n```\nSelesai.'
    expect(parseLlmJson(text, schema)).toEqual({ title: 'Halo', n: 2 })
  })

  it('melempar LlmJsonError dengan alasan yang jelas bila bentuknya salah', () => {
    expect(() => parseLlmJson('{"title":"x"}', schema)).toThrow(/n/)
    expect(() => parseLlmJson('tidak ada json', schema)).toThrow(LlmJsonError)
    expect(() => parseLlmJson('{"title": }', schema)).toThrow(LlmJsonError)
  })
})
