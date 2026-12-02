'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/cn'

type Theme = 'light' | 'dark'

/** Runs in <head> before first paint so a saved dark theme never flashes light. */
export const themeScript = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`

export function ThemeToggle({ solid }: { solid: boolean }) {
  const t = useTranslations('Nav')
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (next === 'dark') document.documentElement.dataset.theme = 'dark'
    else delete document.documentElement.dataset.theme
    try {
      localStorage.setItem('theme', next)
    } catch {}
  }

  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t('lightMode') : t('darkMode')}
      title={dark ? t('lightMode') : t('darkMode')}
      className={cn('grid size-10 place-items-center rounded-full', solid ? 'hover:bg-ink/5' : 'hover:bg-white/10')}
    >
      {dark ? <Sun className="size-[1.1rem]" /> : <Moon className="size-[1.1rem]" />}
    </button>
  )
}
