import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ChevronDown, Luggage, PlaneLanding, Stamp, Timer } from 'lucide-react'
import { getTour } from '@/lib/content'
import { alternates } from '@/lib/seo'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { ButtonLink, buttonClass } from '@/components/ui/ButtonLink'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { PlanCta } from '@/components/sections/PlanCta'
import { LayoverPicker, type LayoverWindow } from '@/features/layover/LayoverPicker'

/** Each connection window is built on an existing Sador tour, so prices and booking stay in one place. */
const WINDOWS = [
  { key: 'short', tour: 'addis-ababa-half-day-city-tour', image: 'addis-trinity' },
  { key: 'day', tour: 'addis-ababa-full-day-city-tour', image: 'entoto-park' },
  { key: 'overnight', tour: 'day-trip-debre-libanos-blue-nile-gorge', image: 'debre-libanos-bridge' },
  { key: 'stopover', tour: '3-days-lalibela', image: 'lalibela-bete-giorgis' },
] as const

const FLIGHT_POINTS = [
  { key: 'track', Icon: PlaneLanding },
  { key: 'buffer', Icon: Timer },
  { key: 'visa', Icon: Stamp },
  { key: 'luggage', Icon: Luggage },
] as const

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Layover' })
  return { title: t('metaTitle'), description: t('lede'), alternates: alternates(locale, '/layover-tours') }
}

export default async function LayoverPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('Layover')
  const tn = await getTranslations('Nav')

  const windows: LayoverWindow[] = WINDOWS.map((w) => {
    const usd = getTour(w.tour, locale)?.price?.fromUsd
    return {
      key: w.key,
      label: t(`windows.${w.key}.label`),
      name: t(`windows.${w.key}.name`),
      fit: t(`windows.${w.key}.fit`),
      intro: t(`windows.${w.key}.intro`),
      steps: t.raw(`windows.${w.key}.steps`) as LayoverWindow['steps'],
      image: w.image,
      tourSlug: w.tour,
      price: usd ? t('from', { price: `$${usd}` }) : t('priceOnRequest'),
      perPerson: usd ? t('perPerson') : undefined,
    }
  })
  const faq = t.raw('faq') as { q: string; a: string }[]

  return (
    <>
      <PageHero image="addis-skyline-aerial" kicker={t('kicker')} title={t('title')} lede={t('lede')} crumbs={[{ label: tn('home'), href: '/' }, { label: tn('layover') }]}>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/contact">{t('ctaPlan')}</ButtonLink>
          <a href="#windows" className={buttonClass('glass')}>
            {t('ctaTimes')}
          </a>
        </div>
      </PageHero>

      <section id="windows" className="container-x scroll-mt-24 py-20 sm:py-28">
        <SectionHeader align="center" kicker={t('pickerKicker')} title={t('pickerTitle')} lede={t('pickerLede')} />
        <LayoverPicker windows={windows} labels={{ yourDay: t('yourDay'), book: t('book'), seeTour: t('seeTour') }} />
      </section>

      <section className="bg-night py-20 text-cream sm:py-28">
        <div className="container-x">
          <SectionHeader tone="dark" kicker={t('flightsKicker')} title={t('flightsTitle')} lede={t('flightsLede')} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FLIGHT_POINTS.map(({ key, Icon }, i) => (
              <Reveal as="li" key={key} delay={i * 70} className="rounded-[1.75rem] border border-cream/10 bg-cream/[0.04] p-7">
                <span className="grid size-11 place-items-center rounded-full bg-sun text-night">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-6 font-serif text-2xl leading-tight">{t(`flights.${key}.title`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-cream/70">{t(`flights.${key}.body`)}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <Reveal>
          <p className="kicker text-muted">{t('faqKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('faqTitle')}</h2>
        </Reveal>
        <Reveal className="divide-y divide-line border-y border-line">
          {faq.map((f, i) => (
            <details key={i} className="group py-5" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl leading-snug [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </Reveal>
      </section>

      <PlanCta image="addis-night" />
    </>
  )
}
