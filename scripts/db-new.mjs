import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'

const name = process.argv[2]?.replace(/[^a-z0-9_]+/gi, '_').toLowerCase()
if (!name) {
  console.error('Pemakaian: pnpm db:migrate <nama_migrasi>')
  process.exit(1)
}
const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14)
const path = join(process.cwd(), 'supabase', 'migrations', `${stamp}_${name}.sql`)
await writeFile(path, '', { flag: 'wx' })
console.log(path)
