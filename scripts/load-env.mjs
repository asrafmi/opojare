import { existsSync, readFileSync } from 'node:fs'
import process from 'node:process'

/** Memuat .env.local ke process.env untuk skrip di luar Next.js (nilai bertanda kutip didukung). */
export function loadEnvLocal(path = '.env.local') {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
    if (!match || match[1] in process.env) continue
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
}
