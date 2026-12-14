import { Suspense } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getTourCards } from '@/lib/content'
import { PageHero } from '@/components/ui/PageHero'
import { TourExplorer } from '@/features/tours/TourExplorer'
import { PlanCta } from '@/components/sections/PlanCta'
import { JsonLd, itemListLd } from '@/components/seo/JsonLd'

import { absolute, alternates, localePath, pageImage, socialMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Tours' })
  const title = t('metaTitle')
  const description = t('metaDescription')
  return { title, description, alternates: alternates(locale, '/tours'), ...socialMetadata(locale, '/tours', { title, description, image: pageImage('gheralta-cliffs', title) }) }
}

export default async function ToursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('Tours')
  const tn = await getTranslations('Nav')
  const tours = getTourCards(locale)
  return (
    <>
      <JsonLd data={itemListLd(t('title'), tours.map((tour) => ({ name: tour.title, url: absolute(localePath(locale, `/tours/${tour.slug}`)) })))} />
      <PageHero
        image="gheralta-cliffs"
        kicker={t('kicker')}
        title={t('title')}
        lede={t('lede')}
        crumbs={[{ label: tn('home'), href: '/' }, { label: tn('tours') }]}
      />
      <section className="container-x py-14 sm:py-20">
        <Suspense>
          <TourExplorer tours={tours} />
        </Suspense>
      </section>
      <PlanCta image="lalibela-bete-mariam" />
    </>
  )
}
