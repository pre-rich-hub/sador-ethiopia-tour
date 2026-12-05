import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getTourCards, type TourSummary } from '@/lib/content'
import { journeyStyles, type JourneyStyle } from '@/features/home/journey-styles'
import { HeroSlideshow } from '@/features/home/HeroSlideshow'
import { Intro } from '@/features/home/Intro'
import { FeaturedTours } from '@/features/home/FeaturedTours'
import { PopularDestinations } from '@/features/home/PopularDestinations'
import { JourneysByStyle } from '@/features/home/JourneysByStyle'
import { FestivalsBand } from '@/features/home/FestivalsBand'
import { WhySador } from '@/features/home/WhySador'
import { Testimonials } from '@/components/sections/Testimonials'
import { PlanCta } from '@/components/sections/PlanCta'
import { SectionHeader, Accent } from '@/components/ui/SectionHeader'
import { JsonLd, organizationLd } from '@/components/seo/JsonLd'
import { alternates, socialMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Meta' })
  const title = t('title')
  const description = t('description')
  return {
    title: { absolute: title },
    description,
    alternates: alternates(locale, '/'),
    ...socialMetadata(locale, '/', { title, description }),
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('Home.styles')
  const tourCards = getTourCards(locale)
  const toursByStyle = Object.fromEntries(
    journeyStyles.map((style) => [
      style,
      tourCards
        .filter((tour) => tour.category === style || (style === 'eastern' && tour.category === 'desert'))
        .slice(0, 3),
    ]),
  ) as Record<JourneyStyle, TourSummary[]>

  return (
    <>
      <JsonLd data={organizationLd()} />
      <HeroSlideshow />
      <Intro />
      <FeaturedTours />
      <PopularDestinations />
      <section className="bg-paper py-24 sm:py-32">
        <div className="container-x">
          <SectionHeader align="center" kicker={t('kicker')} title={t.rich('title', { em: (c) => <Accent>{c}</Accent> })} lede={t('lede')} />
          <JourneysByStyle toursByStyle={toursByStyle} />
        </div>
      </section>
      <FestivalsBand />
      <Testimonials />
      <WhySador />
      <PlanCta />
    </>
  )
}
