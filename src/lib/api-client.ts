// Satu-satunya lapisan yang memanggil API dari browser (konvensi bagian 8).
import { httpRequest, type HttpRequest } from '@/lib/http'
import type { PublicReport } from '@/lib/report/types'
import type { CreateReportPayload } from '@/lib/types/chat'

const PAY_TIMEOUT_MS = 20_000

export interface ApiResult<T> {
  status: number
  /** Cuma terisi kalau sukses. */
  data?: T
  error?: { code: string; message: string }
}

export interface ReportStatusData {
  status: 'queued' | 'processing' | 'done' | 'failed'
  stage: string | null
  progress: number
  errorCode: string | null
}

async function call<T>(request: HttpRequest): Promise<ApiResult<T>> {
  const { status, ok, body } = await httpRequest(request)
  // API kita selalu membalas JSON. Teks mentah berarti galat di luar aplikasi, misalnya dari proxy.
  if (typeof body !== 'object' || body === null) throw new Error(`Respons ${status} bukan JSON`)
  const envelope = body as Omit<ApiResult<T>, 'status'>
  return { status, data: ok ? envelope.data : undefined, error: envelope.error }
}

const reportUrl = (publicId: string) => `/api/reports/${publicId}`

export const createReport = (payload: CreateReportPayload) =>
  call<{ publicId: string }>({ url: '/api/reports', method: 'POST', body: payload })

export const getReport = (publicId: string) => call<PublicReport>({ url: reportUrl(publicId) })

export const getReportStatus = (publicId: string) => call<ReportStatusData>({ url: `${reportUrl(publicId)}/status` })

export const deleteReport = (publicId: string) =>
  call<{ deleted: true }>({ url: reportUrl(publicId), method: 'DELETE' })

export const startPayment = (publicId: string) =>
  call<{ url: string }>({ url: `${reportUrl(publicId)}/pay`, method: 'POST', timeoutMs: PAY_TIMEOUT_MS })

export const unlockWithoutPayment = (publicId: string) =>
  call<{ unlocked: true }>({ url: `${reportUrl(publicId)}/unlock`, method: 'POST' })
