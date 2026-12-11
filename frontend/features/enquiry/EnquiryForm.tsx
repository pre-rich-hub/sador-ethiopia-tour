'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { CheckCircle2, Send } from 'lucide-react'
import { site } from '@/content/site'
import { buttonClass } from '@/components/ui/ButtonLink'

type Status = 'idle' | 'sending' | 'sent' | 'error'

/**
 * Posts the enquiry to the public API, which stores it and emails the team.
 * WhatsApp stays as an alternative for anyone who prefers to chat.
 *
 * Links such as /contact?tour=<slug> preselect a tour. The query is read here in
 * the browser, not by the page, so the contact page stays static: reading
 * searchParams on the server would render it on every visit, which costs
 * Vercel function time.
 */
export function EnquiryForm({ tours }: { tours: { slug: string; title: string }[] }) {
  const t = useTranslations('Enquiry')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const tourSelect = useRef<HTMLSelectElement>(null)

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('tour')
    if (wanted && tourSelect.current && tours.some((x) => x.slug === wanted)) tourSelect.current.value = wanted
  }, [tours])

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    if (status === 'sending') return
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const get = (k: string) => String(f.get(k) ?? '').trim()
    const tour = tours.find((x) => x.slug === get('tour'))
    const fields: [string, string][] = [
      [t('name'), get('name')],
      [t('email'), get('email')],
      [t('phone'), get('phone')],
      [t('country'), get('country')],
      [t('tour'), tour ? tour.title : t('tailorMade')],
      [t('date'), get('date')],
      [t('travellers'), get('travellers')],
    ]
    const lines = [...fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', get('message')]

    setStatus('sending')
    setError('')

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    try {
      const response = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: get('name'), email: get('email'), message: lines.join('\n').trim() }),
        signal: controller.signal,
      })
      const envelope = (await response.json().catch(() => null)) as { success?: boolean; message?: string } | null
      if (!response.ok || !envelope?.success) {
        if (typeof envelope?.message === 'string' && envelope.message.trim()) {
          console.error('Contact enquiry failed:', envelope.message.trim())
        }
        setError(t('sendError'))
        setStatus('error')
        return
      }
      setStatus('sent')
    } catch {
      setError(t('sendError'))
      setStatus('error')
    } finally {
      clearTimeout(timeout)
    }
  }

  if (status === 'sent') {
    return (
      <div className="rounded-[2rem] bg-paper p-8 ring-1 ring-line sm:p-10">
        <CheckCircle2 className="size-10 text-sun" />
        <p className="mt-5 font-serif text-3xl">{t('sentTitle')}</p>
        <p className="mt-3 max-w-lg leading-relaxed text-muted">{t('sentBody')}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass('ink')}>
            {t('whatsappInstead')}
          </a>
          <button
            type="button"
            onClick={() => {
              setStatus('idle')
              setError('')
            }}
            className={buttonClass('outline')}
          >
            {t('editMessage')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[2rem] bg-paper p-6 ring-1 ring-line sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('name')} name="name" required maxLength={155} autoComplete="name" />
        <Field label={t('email')} name="email" type="email" required maxLength={255} autoComplete="email" />
        <Field label={t('phone')} name="phone" type="tel" autoComplete="tel" />
        <Field label={t('country')} name="country" autoComplete="country-name" />
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm font-medium">{t('tour')}</span>
          <select ref={tourSelect} name="tour" defaultValue="" className="field">
            <option value="">{t('tailorMade')}</option>
            {tours.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        <Field label={t('date')} name="date" type="month" />
        <label>
          <span className="mb-2 block text-sm font-medium">{t('travellers')}</span>
          <select name="travellers" defaultValue="2" className="field">
            {['1', '2', '3', '4', '5–7', '8–10', '11+'].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm font-medium">{t('message')}</span>
          <textarea name="message" rows={5} maxLength={4000} className="field resize-y" placeholder={t('messagePlaceholder')} />
        </label>
      </div>
      {status === 'error' && error && (
        <p role="alert" className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </p>
      )}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-muted">{t('privacy')}</p>
        <button
          type="submit"
          disabled={status === 'sending'}
          aria-busy={status === 'sending'}
          className={buttonClass('sun', 'shrink-0 disabled:cursor-not-allowed disabled:opacity-60')}
        >
          {status === 'sending' ? t('sending') : t('send')}
          <Send className="size-4" />
        </button>
      </div>
    </form>
  )
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label>
      <span className="mb-2 block text-sm font-medium">
        {label}
        {props.required && <span> *</span>}
      </span>
      <input className="field" {...props} />
    </label>
  )
}
