import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { img } from '@/lib/images'
import { getPlace } from '@/lib/content'
import { Reveal } from '@/components/ui/Reveal'
import { ArrowRight, Castle, Church, Coffee, Landmark, Mountain, MountainSnow, Trees, Users, type LucideIcon } from 'lucide-react'

/**
 * Mirrors the "Most popular destinations" grid on sadorethiopiatours.com, with its photos.
 * `tint` is the darkened colour along the bottom of each photo, so the card's fade
 * blends into its own picture instead of a flat black.
 */
const POPULAR: { key: string; region: string; place: string; icon: LucideIcon; tint: string }[] = [
  { key: 'axum', region: 'historic-north', place: 'axum', icon: Landmark, tint: '#4d3818' },
  { key: 'gondar', region: 'historic-north', place: 'gondar', icon: Castle, tint: '#454020' },
  { key: 'lalibela', region: 'historic-north', place: 'lalibela', icon: Church, tint: '#3e2e27' },
  { key: 'gheralta', region: 'historic-north', place: 'gheralta', icon: MountainSnow, tint: '#4c4219' },
  { key: 'bale-mountains', region: 'eastern-ethiopia', place: 'bale-mountains', icon: Trees, tint: '#423c23' },
  { key: 'semien-mountains', region: 'historic-north', place: 'simien-mountains', icon: Mountain, tint: '#474c19' },
  { key: 'omo-valley', region: 'cultural-south', place: 'omo-valley', icon: Users, tint: '#27323e' },
  { key: 'harar', region: 'eastern-ethiopia', place: 'harar', icon: Coffee, tint: '#2c3039' },
]

export function PopularDestinations() {
  const t = useTranslations('Home.popular')
  const tr = useTranslations('Regions')
  const tc = useTranslations('Common')
  const locale = useLocale()
  return (
    <section className="container-x py-24 sm:py-32">
      <Reveal className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
        <h2 className="text-balance text-[2.1rem] leading-[1.08] text-ink sm:text-5xl lg:text-[3.4rem]">{t('title')}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{t('lede')}</p>
      </Reveal>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {POPULAR.map((p, i) => {
          const summary = getPlace(p.region, p.place, locale)?.summary
          const Icon = p.icon
          return (
            <Reveal
              key={p.key}
              delay={(i % 4) * 60}
              className="group relative isolate aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-night shadow-[0_24px_50px_-30px_rgba(29,24,19,0.7)] sm:aspect-[3/4] lg:aspect-[2/3]"
            >
              <Link href={`/destinations/${p.region}/${p.place}`} className="absolute inset-0 flex flex-col justify-between p-4 text-cream sm:p-5">
                <Image
                  src={img(`popular/${p.key}`)}
                  alt=""
                  fill
                  sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw"
                  className="-z-20 object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 -z-10"
                  style={{
                    background: `linear-gradient(to top, ${p.tint} 0%, ${p.tint}eb 24%, ${p.tint}00 62%), linear-gradient(to bottom, rgba(29,24,19,0.35), transparent 22%)`,
                  }}
                />

                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-9 place-items-center rounded-full border border-cream/30 bg-night/25 backdrop-blur-md">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="rounded-full border border-cream/30 bg-night/30 px-2.5 py-1 text-[11px] font-semibold leading-none backdrop-blur-md">
                    {tr(`${p.region}.short`)}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-[2rem] leading-[1.05] sm:text-[2.2rem]">{t(`names.${p.key}`)}</h3>
                  {summary && <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-cream/85">{summary}</p>}
                  {/* On hover (or keyboard focus) the round arrow stretches into a full-width bar and "Explore more" slides in. */}
                  <span className="mt-5 flex h-9 w-9 items-center justify-center rounded-full bg-cream text-night transition-[width,background-color] duration-500 ease-out group-hover:w-full group-hover:bg-sun group-has-[:focus-visible]:w-full group-has-[:focus-visible]:bg-sun">
                    <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-[max-width,opacity,margin] duration-500 ease-out group-hover:mr-2 group-hover:max-w-48 group-hover:opacity-100 group-has-[:focus-visible]:mr-2 group-has-[:focus-visible]:max-w-48 group-has-[:focus-visible]:opacity-100">
                      {tc('exploreMore')}
                    </span>
                    <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
