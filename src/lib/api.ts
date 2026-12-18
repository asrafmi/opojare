import 'server-only'
import { NextResponse } from 'next/server'

const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status, headers: NO_STORE })
}

export function fail(code: string, message: string, status: number): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status, headers: NO_STORE })
}

export const PUBLIC_ID_PATTERN = /^[A-Za-z0-9_-]{20,64}$/

export function isPublicId(value: string): boolean {
  return PUBLIC_ID_PATTERN.test(value)
}
