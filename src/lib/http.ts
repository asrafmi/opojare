// Pembungkus pustaka HTTP: cuma file ini yang mengimpor axios, di browser maupun server.
import axios from 'axios'

export interface HttpRequest {
  url: string
  method?: 'GET' | 'POST' | 'DELETE'
  /** Objek dikirim sebagai JSON. String dikirim apa adanya, buat isi yang ikut ditandatangani. */
  body?: object | string
  headers?: Record<string, string>
  timeoutMs?: number
}

export interface HttpResponse {
  status: number
  ok: boolean
  /** Hasil parse JSON, atau teks mentah kalau responsnya bukan JSON. */
  body: unknown
}

/** Status non 2xx ngga melempar error. Yang melempar cuma gagal jaringan dan waktu habis. */
export async function httpRequest({
  url,
  method = 'GET',
  body,
  headers,
  timeoutMs,
}: HttpRequest): Promise<HttpResponse> {
  const res = await axios.request<unknown>({
    url,
    method,
    data: body,
    headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
    timeout: timeoutMs,
    validateStatus: () => true,
  })
  return { status: res.status, ok: res.status >= 200 && res.status < 300, body: res.data }
}
