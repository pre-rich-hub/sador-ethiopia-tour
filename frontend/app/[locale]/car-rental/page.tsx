import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Briefcase, Bus, Car, Check, Crown, Gauge, Hotel, Info, Map, Mountain, PlaneLanding, Presentation, Users } from 'lucide-react'
import { fleet, fleetCredits } from '@/content/fleet'
import { alternates, searchDescription, pageImage, socialMetadata } from '@/lib/seo'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PlanCta } from '@/components/sections/PlanCta'
import { FleetGallery } from '@/components/ui/FleetGallery'

const SERVICES = [
  { key: 'vip', Icon: Crown },
  { key: 'executive', Icon: Briefcase },
  { key: 'conference', Icon: Presentation },
  { key: 'airport', Icon: PlaneLanding },
  { key: 'tourist', Icon: Map },
  { key: 'adventure', Icon: Mountain },
  { key: 'hotel', Icon: Hotel },
  { key: 'group', Icon: Bus },
  { key: 'private', Icon: Car },
] as const
const CATEGORIES = ['sedan', 'suv', 'luxurySuv', 'landcruiser', 'hiace', 'luxuryVan', 'coaster', 'coach'] as const
const OPTIONS = ['hourly', 'halfDay', 'fullDay', 'daily', 'multiDay', 'weekly', 'monthly', 'events', 'airport'] as const

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'CarRental' })
  const title = t('metaTitle')
  const description = searchDescription(t('lede'))
  return { title, description, alternates: alternates(locale, '/car-rental'), ...socialMetadata(locale, '/car-rental', { title, description, image: pageImage('sador/rental-fleet', title) }) }
}

export default async function CarRentalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('CarRental')
  const tn = await getTranslations('Nav')
  const enquire = { pathname: '/contact', query: { tour: 'car-rental' }, hash: 'plan' } as const

  return (
    <>
      <PageHero image="sador/rental-fleet" kicker={t('kicker')} title={t('title')} lede={t('lede')} crumbs={[{ label: tn('home'), href: '/' }, { label: tn('carRental') }]}>
        <ButtonLink href={enquire}>{t('enquire')}</ButtonLink>
      </PageHero>

      <section className="container-x py-20 sm:py-28">
        <SectionHeader kicker={t('introKicker')} title={t('introTitle')} lede={t('introLede')} />
        <p className="-mt-4 mb-10 kicker text-muted sm:mb-12">{t('servicesTitle')}</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ key, Icon }, i) => (
            <Reveal as="li" key={key} delay={(i % 3) * 70} className="flex flex-col rounded-[1.75rem] bg-paper p-7 ring-1 ring-line">
              <span className="grid size-11 place-items-center rounded-full bg-sun text-night">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-5 font-serif text-2xl leading-tight">{t(`services.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(`services.${key}.body`)}</p>
              <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
                {(t.raw(`services.${key}.items`) as string[]).map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-sun-deep" />
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="border-t border-line bg-paper py-20 sm:py-28">
        <div className="container-x">
        <SectionHeader align="center" kicker={t('fleetKicker')} title={t('fleetTitle')} lede={t('fleetLede')} />
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {fleet.map((v, i) => (
            <Reveal key={v.key} delay={(i % 2) * 80} className="flex flex-col overflow-hidden rounded-[1.75rem] bg-paper ring-1 ring-line">
              <FleetGallery photos={v.photos} studio={v.studio} alt={t(`vehicles.${v.key}.name`)}>
                <span className="absolute left-4 top-4 rounded-full bg-night/80 px-3 py-1.5 text-xs font-semibold text-cream backdrop-blur">
                  {t(`vehicles.${v.key}.class`)}
                </span>
              </FleetGallery>
              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-serif text-3xl">{t(`vehicles.${v.key}.name`)}</h3>
                <p className="mt-3 leading-relaxed text-muted">{t(`vehicles.${v.key}.body`)}</p>
                <ul className="mt-5 flex flex-wrap gap-2 text-sm">
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5"><Users className="size-4" />{t('seats', { n: v.seats })}</li>
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5"><Briefcase className="size-4" />{t('bags', { n: v.bags })}</li>
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5"><Gauge className="size-4" />{v.drive}</li>
                </ul>
                <p className="mt-5 text-sm"><span className="font-semibold">{t('bestFor')}</span> {t(`vehicles.${v.key}.bestFor`)}</p>
                <div className="mt-auto flex items-center justify-between gap-4 pt-7">
                  <span className="text-sm font-medium text-muted">{t('priceOnRequest')}</span>
                  <ButtonLink href={enquire} variant="ink">{t('requestCar')}</ButtonLink>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-muted">
          {t('photoCredits')}{' '}
          {fleetCredits.map((c, i) => (
            <span key={c.href}>
              {i > 0 && ' · '}
              <a href={c.href} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{c.label}</a>
            </span>
          ))}
        </p>

        <h3 className="mt-20 text-center font-serif text-3xl sm:text-4xl">{t('categoriesTitle')}</h3>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-[2rem] bg-line sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((k) => (
            <li key={k} className="bg-sand p-6">
              <p className="font-serif text-xl">{t(`categories.${k}.name`)}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{t(`categories.${k}.body`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-start justify-center gap-2 text-center text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          {t('categoriesNote')}
        </p>
        </div>
      </section>

      <section className="container-x py-20 sm:py-28">
        <SectionHeader kicker={t('optionsKicker')} title={t('optionsTitle')} />
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map((k, i) => (
            <Reveal as="li" key={k} delay={(i % 3) * 70} className="border-t border-line pt-5">
              <h3 className="font-serif text-2xl">{t(`options.${k}.title`)}</h3>
              <p className="mt-1.5 leading-relaxed text-muted">{t(`options.${k}.body`)}</p>
            </Reveal>
          ))}
        </ul>
        <p className="mt-12 rounded-2xl bg-sun p-6 leading-relaxed text-night">{t('driverNote')}</p>
      </section>

      <section className="bg-night py-20 text-cream sm:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="kicker text-cream/70">{t('whyKicker')}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('whyTitle')}</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {(t.raw('why') as string[]).map((x) => (
                <li key={x} className="flex gap-3 text-cream/85">
                  <Check className="mt-0.5 size-5 shrink-0 text-sun" />
                  {x}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <p className="kicker text-cream/70">{t('requestKicker')}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('requestTitle')}</h2>
            <p className="mt-5 leading-relaxed text-cream/70">{t('requestLede')}</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2">
              {(t.raw('requestItems') as string[]).map((x, i) => (
                <li key={x} className="flex items-center gap-3 text-cream/85">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sun text-xs font-bold text-night">{i + 1}</span>
                  {x}
                </li>
              ))}
            </ol>
            <div className="mt-8">
              <ButtonLink href={enquire}>{t('enquire')}</ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
      <PlanCta image="awash-landscape" />
    </>
  )
}
