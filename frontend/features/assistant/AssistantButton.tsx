'use client'

import { useTranslations } from 'next-intl'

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
