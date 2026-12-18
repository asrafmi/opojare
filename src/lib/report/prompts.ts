import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const cache = new Map<string, string>()

export async function loadPrompt(file: string): Promise<string> {
  const cached = cache.get(file)
  if (cached) return cached
  const text = await readFile(join(process.cwd(), 'prompts', file), 'utf8')
  cache.set(file, text)
  return text
}
