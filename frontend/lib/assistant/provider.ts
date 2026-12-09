// Groq chat provider over raw fetch. One POST, an SSE response, no SDK.

export type ChatTurn = { role: 'user' | 'assistant'; content: string }

export type ChatStreamRequest = {
  system: string
  messages: ChatTurn[]
  maxOutputTokens: number
  signal: AbortSignal
}

export interface ChatProvider {
  streamChat(req: ChatStreamRequest): AsyncIterable<{ text: string }>
}

type Log = (info: { message: string; data: Record<string, unknown> }) => void

/**
 * A failure we can reason about. `message` is safe to log but not to show a
 * visitor: provider bodies leak model names, quota state and request ids.
 */
export class ProviderError extends Error {
  readonly status: number
  readonly retryable: boolean
  readonly detail: string

  constructor(status: number, retryable: boolean, detail: string) {
    super(`Provider request failed (${status})`)
    this.name = 'ProviderError'
    this.status = status
    this.retryable = retryable
    this.detail = detail
  }
}

const TRANSIENT_STATUS = new Set([408, 409, 425, 429, 500, 502, 503, 504])

// Wording is not contractual, so match the phrases providers actually use.
const TRANSIENT_PHRASES = [
  'high demand', 'overloaded', 'unavailable', 'resource_exhausted', 'resource exhausted', 'try again later', 'temporarily', 'timeout', 'timed out', 'econnreset', 'socket hang up', 'fetch failed', '429', '500', '502', '503', '504',
]

/** Pull a status code out of whatever shape the fetch layer threw. */
function extractStatus(error: unknown): number {
  const c = error as { status?: unknown; code?: unknown; error?: { code?: unknown; status?: unknown } } | null
  const raw = c?.status ?? c?.code ?? c?.error?.status ?? c?.error?.code ?? 0
  const parsed = typeof raw === 'string' ? Number.parseInt(raw, 10) : raw
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : 0
}

// Free-tier quota exhaustion is a 429 but not a transient spike.
function isQuotaExhausted(lowered: string): boolean {
  const phrases = ['quota exceeded', 'exceeded your current quota', 'check your plan and billing', 'billing']
  return phrases.some((p) => lowered.includes(p))
}

export function classifyProviderError(error: unknown): ProviderError {
  if (error instanceof ProviderError) return error
  if (error instanceof Error && error.name === 'AbortError') {
    return new ProviderError(408, true, 'provider request aborted')
  }

  const detail = error instanceof Error ? error.message : String(error)
  const lowered = detail.toLowerCase()
  const status = extractStatus(error)

  if (status === 429 && isQuotaExhausted(lowered)) {
    return new ProviderError(429, false, detail)
  }

  const retryable =
    TRANSIENT_STATUS.has(status) || TRANSIENT_PHRASES.some((p) => lowered.includes(p))
  return new ProviderError(status || 500, retryable, detail)
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name]
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

/** Turn one SSE line into text, or null when it carries none. */
function parseSseLine(line: string): string | null {
  if (!line.startsWith('data:')) return null
  const payload = line.slice(5).trim()
  if (!payload || payload === '[DONE]') return null

  let json: { error?: unknown; choices?: Array<{ delta?: { content?: string | null } }> }
  try {
    json = JSON.parse(payload)
  } catch {
    return null
  }

  if (json.error !== undefined && json.error !== null) {
    const source = typeof json.error === 'object' ? (json.error as { status?: unknown; code?: unknown }) : null
    const status = Number(source?.status ?? source?.code)
    const error = new Error(typeof json.error === 'string' ? json.error : JSON.stringify(json.error)) as Error & { status?: number }
    error.status = Number.isFinite(status) ? status : 500
    throw error
  }

  const text = json.choices?.[0]?.delta?.content
  return typeof text === 'string' && text.length > 0 ? text : null
}

export class GroqProvider implements ChatProvider {
  private readonly baseUrl: string

  constructor(private readonly model: string, private readonly apiKey: string) {
    this.baseUrl = (process.env.GROQ_BASE_URL ?? 'https://api.groq.com/openai/v1').replace(/\/+$/, '')
  }

  async *streamChat(req: ChatStreamRequest): AsyncIterable<{ text: string }> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: 'system', content: req.system }, ...req.messages],
        max_tokens: req.maxOutputTokens,
        stream: true,
      }),
      signal: req.signal,
    })

    if (!res.ok) {
      const body = await res.text().catch(() => '')
      const error = new Error(
        `Groq request failed (${res.status})${body ? `: ${body.slice(0, 500)}` : ''}`,
      ) as Error & { status?: number }
      error.status = res.status
      throw error
    }

    if (!res.body) throw new Error('Groq response had no body')

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        let newline: number
        while ((newline = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, newline).replace(/\r$/, '')
          buffer = buffer.slice(newline + 1)
          const text = parseSseLine(line)
          if (text) yield { text }
        }
      }

      buffer += decoder.decode()
      const tail = buffer.replace(/\r$/, '')
      if (tail) {
        const text = parseSseLine(tail)
        if (text) yield { text }
      }
    } finally {
      reader.releaseLock()
    }
  }
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('aborted'))
      return
    }
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new Error('aborted'))
    }, { once: true })
  })
}

/**
 * Prime the iterator so an upstream error surfaces before yielding, then buffer
 * the first chunk and hand it over exactly once. Transient failures retry with
 * exponential backoff + jitter; a reply is never repeated mid-answer.
 */
async function openStreamWithRetry(
  open: () => AsyncIterable<{ text: string }>,
  signal: AbortSignal,
  onRetry: (info: { attempt: number; waitMs: number; reason: string }) => void,
): Promise<AsyncIterable<{ text: string }>> {
  const max = envInt('ASSISTANT_MAX_ATTEMPTS', 3)
  let lastError: ProviderError | null = null

  for (let i = 1; i <= max; i++) {
    const iterator = open()[Symbol.asyncIterator]()

    try {
      let buffered: IteratorResult<{ text: string }> | null = await iterator.next()

      return {
        [Symbol.asyncIterator]: () => ({
          next: async (): Promise<IteratorResult<{ text: string }>> => {
            if (buffered !== null) {
              const value = buffered
              buffered = null
              return value
            }
            return iterator.next()
          },
          [Symbol.asyncIterator]() {
            return this
          },
        }),
      }
    } catch (error) {
      const providerError = classifyProviderError(error)
      lastError = providerError

      if (!providerError.retryable || i === max) throw providerError
      if (signal.aborted) throw providerError

      const waitMs = Math.round(
        envInt('ASSISTANT_RETRY_BASE_MS', 500) * 2 ** (i - 1) * (0.5 + Math.random()),
      )
      onRetry({ attempt: i, waitMs, reason: providerError.detail })
      await sleep(waitMs, signal)
    }
  }

  throw lastError ?? new ProviderError(503, true, 'provider unavailable')
}

/**
 * Try a second model when the primary exhausts its retries. Quota is
 * account-wide, so a non-retryable failure skips the fallback.
 */
function withFallback(
  primary: ChatProvider,
  fallback: ChatProvider | null,
  log: Log,
): ChatProvider {
  return {
    async *streamChat(req: ChatStreamRequest) {
      const open = (p: ChatProvider) => () => p.streamChat(req)
      let yielded = false

      try {
        const stream = await openStreamWithRetry(open(primary), req.signal, (info) =>
          log({
            message: 'assistant provider retry',
            data: { attempt: info.attempt, waitMs: info.waitMs, reason: info.reason },
          }),
        )
        for await (const delta of stream) {
          yielded = true
          yield delta
        }
        return
      } catch (error) {
        const providerError = classifyProviderError(error)
        // Only fall back when the primary failed before yielding any text.
        if (yielded || !fallback || !providerError.retryable) throw providerError
        log({
          message: 'assistant falling back to secondary model',
          data: { reason: providerError.detail },
        })
      }

      const stream = await openStreamWithRetry(open(fallback), req.signal, (info) =>
        log({
          message: 'assistant fallback retry',
          data: { attempt: info.attempt, waitMs: info.waitMs, reason: info.reason },
        }),
      )
      for await (const delta of stream) yield delta
    },
  }
}

export function createProvider(log: Log = () => undefined): ChatProvider {
  const apiKey = process.env.GROQ_API_KEY ?? ''
  const primaryModel = process.env.ASSISTANT_MODEL?.trim() || 'openai/gpt-oss-120b'
  const fallbackRaw = process.env.ASSISTANT_FALLBACK_MODEL
  const fallbackModel = fallbackRaw === undefined ? 'openai/gpt-oss-20b' : fallbackRaw.trim()

  const primary = new GroqProvider(primaryModel, apiKey)
  const fallback =
    fallbackModel && fallbackModel !== primaryModel
      ? new GroqProvider(fallbackModel, apiKey)
      : null

  return withFallback(primary, fallback, log)
}
