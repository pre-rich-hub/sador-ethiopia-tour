'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { MapPin } from 'lucide-react'
import { img } from '@/lib/images'
import { cn } from '@/lib/cn'
import { buttonClass } from '@/components/ui/ButtonLink'
import { Link } from '@/i18n/navigation'

type Move = 'in' | 'out' | 'left' | 'right' | 'up'

/**
 * The hero reel. Each shot has its own camera move and focal point (`pos`, the
 * CSS object-position) so it plays like footage rather than a photo carousel.
 */
const slides: { image: string; place: string; href: string; move: Move; pos?: string }[] = [
  { image: 'hero-lalibela-bete-giorgis', place: 'lalibela', href: '/destinations/historic-north/lalibela', move: 'out', pos: '50% 60%' },
  { image: 'hero-simien-valley', place: 'simien', href: '/destinations/historic-north/simien-mountains', move: 'right', pos: '50% 70%' },
  { image: 'hero-walia-ibex', place: 'walia', href: '/destinations/historic-north/simien-mountains', move: 'in', pos: '45% 35%' },
  { image: 'hero-danakil-dallol', place: 'dallol', href: '/destinations/afar/danakil-depression', move: 'up', pos: '50% 40%' },
  { image: 'hero-ethiopian-wolf', place: 'wolf', href: '/destinations/eastern-ethiopia/bale-mountains', move: 'left', pos: '35% 60%' },
  { image: 'hero-hamer-women', place: 'hamer', href: '/destinations/cultural-south/omo-valley', move: 'out', pos: '50% 30%' },
  { image: 'hero-harenna-forest', place: 'harenna', href: '/destinations/eastern-ethiopia/bale-mountains', move: 'in', pos: '50% 60%' },
  { image: 'hero-mountain-nyala', place: 'nyala', href: '/destinations/eastern-ethiopia/bale-mountains', move: 'up', pos: '45% 50%' },
  { image: 'hero-gelada', place: 'gelada', href: '/destinations/historic-north/simien-mountains', move: 'in', pos: '40% 45%' },
  { image: 'hero-chebera-elephants', place: 'chebera', href: '/destinations/coffee-route/chebera-churchura-national-park', move: 'right', pos: '50% 55%' },
  { image: 'hero-unity-park-palace', place: 'unity', href: '/destinations/addis-ababa/unity-park', move: 'out', pos: '50% 55%' },
]

/** Time on each shot; the move runs a little longer so it never stops during the crossfade. */
const DURATION = 5200
const MOVE_MS = DURATION + 1600

export function HeroSlideshow() {
  const t = useTranslations('Home.hero')
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  // Slides whose image has finished loading; a slide is only shown once it is ready.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set())
  // Slides mounted so far (current, previous and the next one being preloaded).
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]))
  const [due, setDue] = useState(false)
  const next = (i + 1) % slides.length

  const markLoaded = useCallback((n: number) => setLoaded((s) => (s.has(n) ? s : new Set(s).add(n))), [])

  // Preload the next shot only after the current one has loaded, so extra
  // full-screen photos never compete with the LCP image on first paint.
  useEffect(() => {
    if (!loaded.has(i)) return
    const id = setTimeout(() => setMounted((s) => (s.has(next) ? s : new Set(s).add(next))), 800)
    return () => clearTimeout(id)
  }, [i, next, loaded])

  // Each shot's timer; it only marks the change as due.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setDue(false)
    const id = setTimeout(() => setDue(true), DURATION)
    return () => clearTimeout(id)
  }, [i])

  // Advance once the change is due, the next image is ready and the tab is visible.
  useEffect(() => {
    if (!due || !loaded.has(next)) return
    const go = () => {
      if (document.hidden) return
      setPrev(i)
      setI(next)
    }
    if (!document.hidden) return go()
    document.addEventListener('visibilitychange', go, { once: true })
    return () => document.removeEventListener('visibilitychange', go)
  }, [due, loaded, next, i])

  return (
    <section
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-night text-cream"
      aria-roledescription="carousel"
    >
      {slides.map((s, n) => {
        if (!mounted.has(n) && n !== i) return null
        const current = n === i
        const leaving = n === prev
        return (
          <div
            key={s.image}
            aria-hidden={!current}
            className={cn(
              'absolute inset-0 overflow-hidden',
              // The incoming shot fades in on top; the outgoing one stays fully visible beneath it, so there is no dip to black.
              current ? '-z-20 opacity-100 transition-opacity duration-[1400ms] ease-in-out' : leaving ? '-z-30 opacity-100' : '-z-30 opacity-0',
            )}
          >
            <Image
              src={img(s.image)}
              alt=""
              fill
              priority={n === 0}
              sizes="100vw"
              onLoad={() => markLoaded(n)}
              className="animate-reel object-cover will-change-transform"
              style={{ objectPosition: s.pos, animation: current || leaving ? `reel-${s.move} ${MOVE_MS}ms linear both` : undefined }}
            />
          </div>
        )
      })}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/35 to-night/50" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_60%,rgba(29,24,19,0.55),transparent_60%)]" />

      <div className="container-x flex flex-1 flex-col items-center justify-center pb-40 pt-32 text-center sm:pb-44">
        <h1 className="mx-auto max-w-[15ch] animate-rise text-balance text-[3.1rem] font-light leading-[0.98] [animation-delay:120ms] sm:text-7xl lg:text-[6.4rem]">
          {t.rich('title', { em: (c) => <em className="font-normal italic">{c}</em> })}
        </h1>
        <p className="mx-auto mt-7 max-w-xl animate-rise text-pretty text-base leading-relaxed text-cream/85 [animation-delay:220ms] sm:text-lg">
          {t('body')}
        </p>
        <div className="mt-9 flex animate-rise flex-col justify-center gap-3 [animation-delay:320ms] sm:flex-row">
          <Link href="/tours" className={buttonClass('sun')}>
            {t('ctaTours')}
          </Link>
          <Link href="/contact#plan" className={buttonClass('glass')}>
            {t('ctaPlan')}
          </Link>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0">
        <div className="container-x flex flex-col items-center pb-8 sm:pb-10">
          <Link
            href={slides[i].href}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-md hover:bg-white/20"
          >
            <MapPin className="size-4 text-cream/70" />
            {t(`slides.${slides[i].place}`)}
          </Link>
        </div>
      </div>
    </section>
  )
}
