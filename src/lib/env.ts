import 'server-only'

export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Variabel lingkungan ${name} belum diisi`)
  return value
}

function intEnv(name: string, fallback: number, min = 0): number {
  const raw = process.env[name]
  if (raw === undefined || raw === '') return fallback
  const value = Number(raw)
  if (!Number.isInteger(value) || value < min) {
    console.warn(`[env] ${name} tidak sah, memakai nilai bawaan ${fallback}`)
    return fallback
  }
  return value
}

function strEnv(name: string, fallback: string): string {
  return process.env[name] || fallback
}

export function supabaseEnv(): { url: string; secretKey: string } {
  return { url: requireEnv('SUPABASE_URL'), secretKey: requireEnv('SUPABASE_SECRET_KEY') }
}

export function llmEnv() {
  return {
    apiKey: requireEnv('ANTHROPIC_API_KEY'),
    notesModel: strEnv('ANTHROPIC_MODEL_NOTES', 'claude-haiku-5-5'),
    writerModel: strEnv('ANTHROPIC_MODEL_WRITER', 'claude-sonnet-5-5'),
    maxRetries: intEnv('LLM_MAX_RETRIES', 3),
    notesMaxTokens: intEnv('LLM_NOTES_MAX_TOKENS', 8000, 500),
    skeletonMaxTokens: intEnv('LLM_SKELETON_MAX_TOKENS', 6000, 500),
    sectionMaxTokens: intEnv('LLM_SECTION_MAX_TOKENS', 9000, 500),
    chunkChars: intEnv('LLM_CHUNK_CHARS', 120_000, 5_000),
  }
}

export function limitsEnv() {
  return {
    maxMessages: intEnv('MAX_MESSAGES', 60_000, 100),
    minMessages: intEnv('MIN_MESSAGES', 30, 1),
    maxBodyBytes: intEnv('MAX_BODY_BYTES', 12_000_000, 10_000),
    maxConcurrentReports: intEnv('MAX_CONCURRENT_REPORTS', 2, 1),
    staleProcessingMinutes: intEnv('STALE_PROCESSING_MINUTES', 10, 1),
    chatRetentionHours: intEnv('CHAT_RETENTION_HOURS', 24, 1),
    freeSections: intEnv('FREE_SECTIONS', 2, 1),
  }
}

export function canFakeUnlock(): boolean {
  return process.env.ALLOW_FAKE_UNLOCK === 'true'
}
