'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Check, Clock, Sparkles } from 'lucide-react'
import { img } from '@/lib/images'
import { cn } from '@/lib/cn'
import { ButtonLink } from '@/components/ui/ButtonLink'

export interface LayoverExperience {
  key: string
  /** Duration, e.g. "3–4 hours". */
  label: string
  name: string
  tagline: string
  intro: string
  /** Steps with a title are numbered stops; steps without are highlights. */
  steps: { title?: string; text: string }[]
  customize: string
  image: string
}

/**
 * All stopover experiences as cards, with a sticky bar of buttons on top.
 * A button scrolls to its card; the highlighted button follows the card in view.
 */
export function LayoverPicker({
  experiences,
  labels,
}: {
  experiences: LayoverExperience[]
  labels: { yourExperience: string; itinerary: string; stop: string; customize: string; book: string }
}) {
  const [active, setActive] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      // A card counts as "in view" when it crosses the upper middle of the screen.
      { rootMargin: '-35% 0px -55% 0px' },
    )
    cards.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const go = (i: number) => {
    setActive(i)
    cards.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <nav className="sticky top-[72px] z-30 -mx-5 mb-10 bg-sand/95 px-5 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-[1.5rem] sm:px-3 lg:top-20">
        <div className="scrollbar-none grid auto-cols-[minmax(11rem,1fr)] grid-flow-col gap-3 overflow-x-auto">
          {experiences.map((x, i) => (
            <button
              key={x.key}
              type="button"
              onClick={() => go(i)}
              aria-current={i === active ? 'true' : undefined}
              className={cn(
                'flex flex-col items-start gap-1 rounded-2xl px-5 py-3.5 text-left ring-1 transition-colors',
                i === active ? 'bg-ink text-sand ring-ink' : 'bg-paper ring-line hover:ring-ink/40',
              )}
            >
              <span className={cn('flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em]', i === active ? 'text-sand/70' : 'text-muted')}>
                <Clock className="size-3.5" />
                {x.label}
              </span>
              <span className="font-serif text-lg leading-tight">{x.name}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="space-y-8 sm:space-y-10">
        {experiences.map((w, i) => {
          const stops = w.steps.some((s) => s.title)
          return (
            <article
              key={w.key}
              id={`stopover-${w.key}`}
              data-index={i}
              ref={(el) => {
                cards.current[i] = el
              }}
              className="grid scroll-mt-52 overflow-hidden rounded-[2rem] bg-paper ring-1 ring-line lg:grid-cols-[1fr_1.15fr]"
            >
              {/* Photo side alternates so the long list keeps a rhythm. */}
              <div className={cn('relative min-h-[18rem] lg:min-h-full', i % 2 === 1 && 'lg:order-2')}>
                <Image src={img(w.image)} alt={w.label} fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/75 via-transparent to-transparent" />
                <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-sun px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-night">
                  <Clock className="size-3.5" />
                  {w.label}
                </span>
                <div className="absolute inset-x-6 bottom-6 text-cream">
                  <span className="font-serif text-5xl font-light text-cream/60">0{i + 1}</span>
                  <h3 className="mt-1 font-serif text-3xl leading-tight sm:text-4xl">{w.name}</h3>
                </div>
              </div>

              <div className="flex flex-col p-7 sm:p-10">
                <p className="kicker text-muted">{w.tagline}</p>
                <p className="mt-4 text-lg leading-relaxed text-ink/85">{w.intro}</p>

                <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-muted">{stops ? labels.itinerary : labels.yourExperience}</p>
                {stops ? (
                  <ol className="mt-4">
                    {w.steps.map((s, k) => (
                      <li key={k} className="grid grid-cols-[5rem_1fr] gap-4">
                        <span className="relative pb-5 pt-0.5 text-sm font-semibold text-sun-deep">
                          {labels.stop.replace('{n}', String(k + 1))}
                          {k < w.steps.length - 1 && <span aria-hidden className="absolute bottom-1 right-0 top-6 w-px bg-line" />}
                          <span aria-hidden className="absolute right-[-3px] top-[0.55rem] size-[7px] rounded-full bg-sun" />
                        </span>
                        <span className="pb-5 leading-relaxed">
                          <span className="block font-serif text-lg">{s.title}</span>
                          <span className="text-sm text-muted">{s.text}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {w.steps.map((s, k) => (
                      <li key={k} className="flex gap-3 leading-relaxed">
                        <Check className="mt-1 size-4 shrink-0 text-sun-deep" />
                        {s.text}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 rounded-2xl bg-sand p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Sparkles className="size-4 text-sun-deep" />
                    {labels.customize}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{w.customize}</p>
                </div>

                <div className="mt-auto flex justify-end pt-7">
                  <ButtonLink href={{ pathname: '/contact', query: { tour: 'layover' }, hash: 'plan' }}>{labels.book}</ButtonLink>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
