import { assistantSystemPrompt } from '@/lib/assistant/knowledge'
import { contextCapReached } from '@/lib/assistant/gating'
import { classifyProviderError, createProvider } from '@/lib/assistant/provider'
import { localeNames, locales, type AppLocale } from '@/i18n/routing'

export const runtime = 'nodejs'
export const maxDuration = 60

const MAX_CHARS = 2000

/** Simple per-IP limit: each server instance allows LIMIT requests per WINDOW_MS. */
const LIMIT = 20
const WINDOW_MS = 10 * 60 * 1000
const hits = new Map<string, number[]>()

function envInt(name: string, fallback: number): number {
  const raw = process.env[name]
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > LIMIT
}

type Turn = { role: 'user' | 'assistant'; content: string }

function parse(body: unknown): { messages: Turn[]; locale: AppLocale } | null {
  if (!body || typeof body !== 'object') return null
  const { messages, locale } = body as { messages?: unknown; locale?: unknown }
  const maxMessages = envInt('ASSISTANT_MAX_MESSAGES', 20)
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > maxMessages) return null
  const turns: Turn[] = []
  for (const m of messages) {
    if (!m || typeof m !== 'object') return null
    const { role, content } = m as { role?: unknown; content?: unknown }
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null
    const text = content.trim().slice(0, MAX_CHARS)
    if (!text) return null
    turns.push({ role, content: text })
  }
  // The conversation must start and end with the visitor and alternate in between.
  if (turns[0].role !== 'user' || turns[turns.length - 1].role !== 'user') return null
  if (turns.some((t, i) => i > 0 && t.role === turns[i - 1].role)) return null
  const loc = locales.includes(locale as AppLocale) ? (locale as AppLocale) : 'en'
  return { messages: turns, locale: loc }
}

export async function POST(request: Request) {
  const enabled = process.env.ASSISTANT_ENABLED?.trim().toLowerCase()
  if (enabled === 'false' || enabled === '0' || enabled === 'off' || enabled === 'no') {
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
  if (!process.env.GROQ_API_KEY?.trim()) {
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (rateLimited(ip)) return Response.json({ error: 'rate_limited' }, { status: 429 })

  const declared = Number(request.headers.get('content-length') ?? 0)
  if (Number.isFinite(declared) && declared > 100_000) {
    return Response.json({ error: 'bad_request' }, { status: 413 })
  }
  const input = parse(await request.json().catch(() => null))
  if (!input) return Response.json({ error: 'bad_request' }, { status: 400 })

  const system = `${assistantSystemPrompt()}\n\nThe visitor is browsing the ${localeNames[input.locale]} version of the site.`
  const contextChars =
    system.length + input.messages.reduce((sum, m) => sum + m.content.length, 0)
  if (contextCapReached(contextChars)) {
    return Response.json({ error: 'rate_limited' }, { status: 429 })
  }

  const messages = input.messages.slice(-envInt('ASSISTANT_MAX_HISTORY_MESSAGES', 12))
  if (messages[0]?.role === 'assistant') messages.shift()

  // Wrap only the newest visitor turn, so earlier history cannot smuggle in
  // delimiter text and the model can tell instructions from conversation.
  const last = messages[messages.length - 1]
  if (last?.role === 'user') {
    messages[messages.length - 1] = { ...last, content: `<user>\n${last.content}\n</user>` }
  }

  const provider = createProvider((info) => console.warn('[assistant]', info.message, info.data))

  const controller = new AbortController()
  const timeout = setTimeout(
    () => controller.abort(),
    envInt('ASSISTANT_STREAM_TIMEOUT_MS', 55000),
  )

  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(streamController) {
      let yielded = false
      try {
        for await (const delta of provider.streamChat({
          system,
          messages,
          maxOutputTokens: envInt('ASSISTANT_MAX_OUTPUT_TOKENS', 600),
          signal: controller.signal,
        })) {
          yielded = true
          streamController.enqueue(encoder.encode(delta.text))
        }
        if (!yielded) {
          try {
            streamController.enqueue(encoder.encode('\u0000error'))
          } catch {
            // The client already cancelled.
          }
        }
      } catch (error) {
        const failure = classifyProviderError(error)
        console.error('[assistant] stream failed', {
          status: failure.status,
          retryable: failure.retryable,
          detail: failure.detail,
        })
        try {
          streamController.enqueue(encoder.encode('\u0000error'))
        } catch {
          // The client already cancelled; nothing left to notify.
        }
      } finally {
        clearTimeout(timeout)
        try {
          streamController.close()
        } catch {
          // Already closed after a cancel.
        }
      }
    },
    cancel() {
      controller.abort()
    },
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  })
}
