import 'server-only'

type Fields = Record<string, string | number | boolean | null | undefined>

/** Log terstruktur. Hanya id, jumlah, durasi, dan kode; isi chat dan prompt tidak boleh masuk `fields`. */
export const log = {
  info(event: string, fields: Fields = {}): void {
    console.info(JSON.stringify({ level: 'info', event, ...fields }))
  },
  warn(event: string, fields: Fields = {}): void {
    console.warn(JSON.stringify({ level: 'warn', event, ...fields }))
  },
  error(event: string, fields: Fields = {}): void {
    console.error(JSON.stringify({ level: 'error', event, ...fields }))
  },
}
