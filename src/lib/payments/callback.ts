import 'server-only'
import { z } from 'zod'

const fields = z.object({
  reference_id: z.string().min(1).max(64),
  trx_id: z.coerce.string().regex(/^\d{1,20}$/),
})

/**
 * Cuma mengambil order mana dan transaksi mana. Field lain (termasuk data pembeli) sengaja dibuang,
 * dan statusnya dicek ulang ke iPaymu. `null` kalau body ngga terbaca.
 */
export async function parseCallback(
  body: string,
  contentType: string,
): Promise<{ ref: string; transactionId: string } | null> {
  let data: unknown
  try {
    if (contentType.includes('json')) data = JSON.parse(body)
    else if (contentType.includes('multipart')) {
      const form = await new Response(body, { headers: { 'Content-Type': contentType } }).formData()
      data = Object.fromEntries(form)
    } else data = Object.fromEntries(new URLSearchParams(body))
  } catch {
    return null
  }
  const parsed = fields.safeParse(data)
  return parsed.success ? { ref: parsed.data.reference_id, transactionId: parsed.data.trx_id } : null
}
