import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { img } from '@/lib/images'
import { getPlace } from '@/lib/content'
import { Reveal } from '@/components/ui/Reveal'
import { ExploreButton } from '@/components/ui/ExploreButton'

/** Mirrors the "Most popular destinations" grid on sadorethiopiatours.com, with its photos. */
const POPULAR = [
  { key: 'axum', region: 'historic-north', place: 'axum' },
  { key: 'gondar', region: 'historic-north', place: 'gondar' },
  { key: 'lalibela', region: 'historic-north', place: 'lalibela' },
  { key: 'gheralta', region: 'historic-north', place: 'gheralta' },
  { key: 'bale-mountains', region: 'eastern-ethiopia', place: 'bale-mountains' },
  { key: 'semien-mountains', region: 'historic-north', place: 'simien-mountains' },
  { key: 'omo-valley', region: 'cultural-south', place: 'omo-valley' },
  { key: 'harar', region: 'eastern-ethiopia', place: 'harar' },
] as const

export function PopularDestinations() {
  const t = useTranslations('Home.popular')
  const tc = useTranslations('Common')
  const locale = useLocale()
  return (
    <section className="container-x py-24 sm:py-32">
      <Reveal className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
        <h2 className="text-balance text-[2.1rem] leading-[1.08] text-ink sm:text-5xl lg:text-[3.4rem]">{t('title')}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{t('lede')}</p>
      </Reveal>
      <div className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
        {POPULAR.map((p, i) => {
          const summary = getPlace(p.region, p.place, locale)?.summary
          return (
            <Reveal key={p.key} delay={(i % 4) * 60} className="group relative aspect-[5/4] overflow-hidden rounded-[1.5rem] md:aspect-square md:rounded-[1.75rem]">
              <Link href={`/destinations/${p.region}/${p.place}`} className="absolute inset-0 flex flex-col justify-end p-5 text-cream md:p-6">
                <Image
                  src={img(`popular/${p.key}`)}
                  alt={t(`names.${p.key}`)}
                  fill
                  sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 25vw"
                  className="-z-20 object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                />
                {/* Light gradient at rest; it deepens on hover (and always on phones and touch screens) so the summary stays readable. */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/80 via-night/15 to-transparent transition-colors duration-500 group-hover:via-night/60 group-hover:from-night/95 max-md:via-night/55 max-md:from-night/95 [@media(hover:none)]:via-night/55 [@media(hover:none)]:from-night/95" />
                <h3 className="font-serif text-2xl leading-tight">{t(`names.${p.key}`)}</h3>
                {/* The summary slides open under the name on hover; phones and touch screens show it all the time. */}
                {summary && (
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-hover:grid-rows-[1fr] max-md:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                    <p className="line-clamp-4 overflow-hidden text-sm leading-relaxed text-cream/85 opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:opacity-100 [@media(hover:none)]:opacity-100">
                      <span className="block pt-2">{summary}</span>
                    </p>
                  </div>
                )}
                <ExploreButton label={tc('exploreMore')} tone="glass" className="mt-4 self-start py-1.5 pl-5 pr-1.5 text-sm" />
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
