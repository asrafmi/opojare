// Menerapkan migrasi di supabase/migrations yang belum tercatat. Tercatat di supabase_migrations
// supaya kompatibel dengan `supabase db push`. Dipakai karena CLI Supabase tidak selalu tersedia.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import pg from 'pg'
import { loadEnvLocal } from './load-env.mjs'

loadEnvLocal()

const ref = new URL(process.env.SUPABASE_URL ?? '').hostname.split('.')[0]
const client = new pg.Client({
  host: process.env.SUPABASE_DB_HOST ?? `db.${ref}.supabase.co`,
  port: Number(process.env.SUPABASE_DB_PORT ?? 5432),
  user: process.env.SUPABASE_DB_USER ?? 'postgres',
  database: 'postgres',
  password: process.env.SUPABASE_DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
})

const dir = join(process.cwd(), 'supabase', 'migrations')
const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()

await client.connect()
try {
  await client.query('create schema if not exists supabase_migrations')
  await client.query(
    'create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text)',
  )
  const applied = new Set(
    (await client.query('select version from supabase_migrations.schema_migrations')).rows.map((r) => r.version),
  )

  for (const file of files) {
    const [version, ...rest] = file.replace(/\.sql$/, '').split('_')
    if (applied.has(version)) continue
    const sql = await readFile(join(dir, file), 'utf8')
    await client.query('begin')
    try {
      await client.query(sql)
      await client.query(
        'insert into supabase_migrations.schema_migrations (version, statements, name) values ($1, $2, $3)',
        [version, [sql], rest.join('_')],
      )
      await client.query('commit')
      console.log(`applied ${file}`)
    } catch (error) {
      await client.query('rollback')
      throw new Error(`${file}: ${error.message}`)
    }
  }
  console.log('migrations up to date')
} finally {
  await client.end()
}
