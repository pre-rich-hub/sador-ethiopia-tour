import Anthropic from '@anthropic-ai/sdk'
import { assistantSystemPrompt } from '@/lib/assistant/knowledge'
import { localeNames, locales, type AppLocale } from '@/i18n/routing'

export const runtime = 'nodejs'
export const maxDuration = 60

const MODEL = 'claude-opus-5-5'
const MAX_MESSAGES = 20
const MAX_CHARS = 2000

/** Simple per-IP limit: each server instance allows LIMIT requests per WINDOW_MS. */
const LIMIT = 20
const WINDOW_MS = 10 * 60 * 1000
const hits = new Map<string, number[]>()

function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > LIMIT
}

let client: Anthropic | null = null

type Turn = { role: 'user' | 'assistant'; content: string }

function parse(body: unknown): { messages: Turn[]; locale: AppLocale } | null {
  if (!body || typeof body !== 'object') return null
  const { messages, locale } = body as { messages?: unknown; locale?: unknown }
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return null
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
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (rateLimited(ip)) return Response.json({ error: 'rate_limited' }, { status: 429 })

  const input = parse(await request.json().catch(() => null))
  if (!input) return Response.json({ error: 'bad_request' }, { status: 400 })

  client ??= new Anthropic()

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 8000,
    // Chat replies are short; low effort keeps them quick and cheap.
    output_config: { effort: 'low' },
    // If a reply is declined by a safety classifier, the API retries it on a fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: [
      // Stable and cached; the language note sits after the cache breakpoint.
      { type: 'text', text: assistantSystemPrompt(), cache_control: { type: 'ephemeral' } },
      { type: 'text', text: `The visitor is browsing the ${localeNames[input.locale]} version of the site.` },
    ],
    messages: input.messages,
  })

  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        const final = await stream.finalMessage()
        if (final.stop_reason === 'refusal') controller.enqueue(encoder.encode('\u0000refusal'))
      } catch (error) {
        if (error instanceof Anthropic.RateLimitError) {
          console.error('[assistant] rate limited by the Claude API')
        } else if (error instanceof Anthropic.APIError) {
          console.error(`[assistant] Claude API error ${error.status}:`, error.message)
        } else {
          console.error('[assistant] stream failed', error)
        }
        controller.enqueue(encoder.encode('\u0000error'))
      } finally {
        controller.close()
      }
    },
    cancel() {
      stream.abort()
    },
  })

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  })
}
