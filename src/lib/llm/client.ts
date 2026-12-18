import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import { llmEnv } from '@/lib/env'
import { LlmTruncatedError } from './json'

export interface LlmRequest {
  stage: string
  model: string
  system: string
  /** Bahan yang sama dipakai berulang antar panggilan; ditandai untuk prompt caching. */
  sharedContext?: string
  prompt: string
  maxTokens: number
}

/** Fungsi pemanggil LLM. Pipeline menerimanya lewat parameter supaya bisa dites dengan LLM palsu. */
export type LlmFn = (request: LlmRequest) => Promise<string>

export interface LlmUsage {
  stage: string
  model: string
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
  durationMs: number
}

let client: Anthropic | null = null

function getClient(): Anthropic {
  if (!client) {
    const { apiKey, maxRetries } = llmEnv()
    client = new Anthropic({ apiKey, maxRetries })
  }
  return client
}

export function createLlm(onUsage: (usage: LlmUsage) => Promise<void> | void): LlmFn {
  return async (request) => {
    const started = Date.now()
    const content: Anthropic.TextBlockParam[] = []
    if (request.sharedContext) {
      content.push({ type: 'text', text: request.sharedContext, cache_control: { type: 'ephemeral' } })
    }
    content.push({ type: 'text', text: request.prompt })

    const message = await getClient()
      .messages.stream({
        model: request.model,
        max_tokens: request.maxTokens,
        system: [{ type: 'text', text: request.system, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content }],
      })
      .finalMessage()

    await onUsage({
      stage: request.stage,
      model: request.model,
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
      cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: message.usage.cache_creation_input_tokens ?? 0,
      durationMs: Date.now() - started,
    })

    if (message.stop_reason === 'max_tokens') throw new LlmTruncatedError('Jawaban model terpotong (max_tokens)')
    return message.content.map((block) => (block.type === 'text' ? block.text : '')).join('')
  }
}
