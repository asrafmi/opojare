import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { supabaseEnv } from '@/lib/env'

let instance: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (!instance) {
    const { url, secretKey } = supabaseEnv()
    instance = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } })
  }
  return instance
}

export class DbError extends Error {
  constructor(operation: string, cause: { message: string }) {
    super(`Database error pada ${operation}: ${cause.message}`)
    this.name = 'DbError'
  }
}

export function assertNoError(operation: string, error: { message: string } | null): void {
  if (error) throw new DbError(operation, error)
}
