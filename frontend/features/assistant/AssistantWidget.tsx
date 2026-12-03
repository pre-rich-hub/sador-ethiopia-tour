'use client'

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowUp, RotateCcw, X } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/cn'

type Turn = { role: 'user' | 'assistant'; content: string }

/** Inline Markdown the assistant uses: links and bold. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const k = `${key}-${m.index}`
    if (m[3]) {
      out.push(<strong key={k}>{m[3]}</strong>)
    } else if (m[2].startsWith('/')) {
      out.push(
        <Link key={k} href={m[2]} className="font-semibold text-sun-deep underline underline-offset-2">
          {m[1]}
        </Link>,
      )
    } else if (/^(https?:|mailto:|tel:)/.test(m[2])) {
      out.push(
        <a key={k} href={m[2]} target="_blank" rel="noopener noreferrer" className="font-semibold text-sun-deep underline underline-offset-2">
          {m[1]}
        </a>,
      )
    } else {
      out.push(m[1])
    }
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Paragraphs and bullet lists. */
function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <>
      {blocks.map((block, b) => {
        const lines = block.split('\n').filter(Boolean)
        if (lines.length && lines.every((l) => /^\s*([-*•]|\d+\.)\s/.test(l))) {
          return (
            <ul key={b} className="my-1.5 list-disc space-y-1 pl-5">
              {lines.map((l, i) => (
                <li key={i}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s/, ''), `${b}-${i}`)}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={b} className="my-1.5 first:mt-0 last:mb-0">
            {lines.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {inline(l, `${b}-${i}`)}
              </Fragment>
            ))}
          </p>
        )
      })}
    </>
  )
}

export function AssistantButton({ onOpen, open }: { onOpen: () => void; open: boolean }) {
  const t = useTranslations('Assistant')
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-expanded={open}
      aria-controls="assistant-panel"
      aria-label={t('open')}
      className="flex items-center gap-2 rounded-full bg-night py-3 pl-3 pr-4 text-sm font-semibold text-cream shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)] ring-1 ring-cream/15 transition-transform hover:-translate-y-0.5 sm:pr-4"
    >
      <span aria-hidden className="text-2xl leading-none">🌍</span>
      <span className="sm:hidden">{t('short')}</span>
      <span className="hidden sm:inline">{t('button')}</span>
    </button>
  )
}

export function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations('Assistant')
  const locale = useLocale()
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!open) return
    field.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [turns, notice])

  useEffect(() => () => abort.current?.abort(), [])

  async function send(text: string) {
    const question = text.trim()
    if (!question || busy) return
    const history: Turn[] = [...turns, { role: 'user', content: question }]
    setTurns([...history, { role: 'assistant', content: '' }])
    setInput('')
    setNotice(null)
    setBusy(true)
    abort.current = new AbortController()

    let answer = ''
    let problem: string | null = null
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Keep the request small: the last 12 turns are plenty of context for a chat like this.
        body: JSON.stringify({ messages: history.slice(-12), locale }),
        signal: abort.current.signal,
      })
      if (!res.ok || !res.body) {
        problem = res.status === 429 ? t('rateLimited') : res.status === 503 ? t('unavailable') : t('error')
      } else {
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          answer += decoder.decode(value, { stream: true })
          const cut = answer.indexOf('\u0000')
          const shown = cut === -1 ? answer : answer.slice(0, cut)
          setTurns([...history, { role: 'assistant', content: shown }])
        }
        const cut = answer.indexOf('\u0000')
        if (cut !== -1) {
          problem = answer.slice(cut + 1) === 'refusal' ? t('refusal') : t('error')
          answer = answer.slice(0, cut)
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') problem = t('error')
    }

    answer = answer.trim()
    // Drop an empty reply so the conversation still alternates visitor / assistant.
    setTurns(answer ? [...history, { role: 'assistant', content: answer }] : turns)
    if (!answer) setInput(question)
    setNotice(problem)
    setBusy(false)
  }

  function reset() {
    abort.current?.abort()
    setTurns([])
    setNotice(null)
    setBusy(false)
    field.current?.focus()
  }

  const suggestions = t.raw('suggestions') as string[]

  return (
    <div
      id="assistant-panel"
      role="dialog"
      aria-modal="false"
      aria-label={t('title')}
      hidden={!open}
      className="fixed inset-x-3 bottom-[8.75rem] z-50 flex max-h-[min(38rem,calc(100svh-10.5rem))] flex-col overflow-hidden rounded-[1.75rem] bg-paper text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] ring-1 ring-line sm:inset-x-auto sm:bottom-[9.75rem] sm:right-7 sm:w-[24rem]"
    >
      <header className="flex items-center gap-3 bg-night px-5 py-4 text-cream">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-cream/10 text-2xl leading-none">🌍</span>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg leading-tight">{t('title')}</p>
          <p className="truncate text-xs text-cream/65">{t('subtitle')}</p>
        </div>
        {turns.length > 0 && (
          <button type="button" onClick={reset} aria-label={t('reset')} title={t('reset')} className="grid size-8 place-items-center rounded-full text-cream/70 hover:bg-cream/10 hover:text-cream">
            <RotateCcw className="size-4" />
          </button>
        )}
        <button type="button" onClick={onClose} aria-label={t('close')} className="grid size-8 place-items-center rounded-full text-cream/70 hover:bg-cream/10 hover:text-cream">
          <X className="size-5" />
        </button>
      </header>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-5 text-[0.92rem] leading-relaxed" aria-live="polite">
        <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-sand px-4 py-3">{t('greeting')}</div>
        {turns.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="rounded-full px-3.5 py-2 text-left text-xs font-medium ring-1 ring-line transition-colors hover:bg-sand hover:ring-ink/30">
                {s}
              </button>
            ))}
          </div>
        )}
        {turns.map((m, i) =>
          m.role === 'user' ? (
            <div key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-sand">
              {m.content}
            </div>
          ) : (
            <div key={i} className="max-w-[88%] rounded-2xl rounded-tl-md bg-sand px-4 py-3">
              {m.content ? (
                <Rich text={m.content} />
              ) : (
                <span className="flex gap-1 py-1.5" aria-label={t('thinking')}>
                  {[0, 150, 300].map((d) => (
                    <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </span>
              )}
            </div>
          ),
        )}
        {notice && <p className="rounded-2xl bg-sun/15 px-4 py-3 text-sm text-ink">{notice}</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="border-t border-line p-3"
      >
        <div className="flex items-end gap-2 rounded-2xl bg-sand p-1.5 pl-4 ring-1 ring-line focus-within:ring-ink/40">
          <textarea
            ref={field}
            rows={1}
            value={input}
            maxLength={2000}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                send(input)
              }
            }}
            placeholder={t('placeholder')}
            aria-label={t('placeholder')}
            className="max-h-32 min-h-[2.5rem] flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-muted [field-sizing:content]"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label={t('send')}
            className={cn('grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-night transition-opacity', (busy || !input.trim()) && 'opacity-40')}
          >
            <ArrowUp className="size-5" />
          </button>
        </div>
        <p className="mt-2 px-1 text-center text-[0.7rem] leading-snug text-muted">{t('disclaimer')}</p>
      </form>
    </div>
  )
}
