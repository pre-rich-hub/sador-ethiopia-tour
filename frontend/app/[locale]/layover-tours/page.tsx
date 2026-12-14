import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Building2, Check, ChevronDown, Coffee, Mail, MessageCircle, Music, Plane, Shirt, ShoppingBasket, Store, UtensilsCrossed } from 'lucide-react'
import { site } from '@/content/site'
import { alternates, searchDescription, pageImage, socialMetadata } from '@/lib/seo'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { ButtonLink, buttonClass } from '@/components/ui/ButtonLink'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { LayoverPicker, type LayoverExperience } from '@/features/layover/LayoverPicker'

const EXPERIENCES = [
  { key: 'unity', image: 'unity-park' },
  { key: 'jubilee', image: 'jubilee-palace' },
  { key: 'heart', image: 'addis-trinity' },
  { key: 'heritage', image: 'addis-lucy' },
  { key: 'entoto', image: 'entoto-maryam' },
  { key: 'overnight', image: 'yod-dancers' },
] as const

const EXTRAS = [
  { key: 'coffee', Icon: Coffee },
  { key: 'crafts', Icon: ShoppingBasket },
  { key: 'shiro', Icon: Shirt },
  { key: 'merkato', Icon: Store },
  { key: 'cuisine', Icon: UtensilsCrossed },
  { key: 'evening', Icon: Music },
] as const

const PICKUP = [
  { key: 'a2a', From: Plane, To: Plane },
  { key: 'a2h', From: Plane, To: Building2 },
  { key: 'h2a', From: Building2, To: Plane },
  { key: 'h2h', From: Building2, To: Building2 },
] as const

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Layover' })
  const title = t('metaTitle')
  const description = searchDescription(t('lede'))
  return { title, description, alternates: alternates(locale, '/layover-tours'), ...socialMetadata(locale, '/layover-tours', { title, description, image: pageImage('addis-skyline-aerial', title) }) }
}

export default async function LayoverPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('Layover')
  const tn = await getTranslations('Nav')

  const experiences: LayoverExperience[] = EXPERIENCES.map((x) => ({
    key: x.key,
    image: x.image,
    label: t(`experiences.${x.key}.label`),
    name: t(`experiences.${x.key}.name`),
    tagline: t(`experiences.${x.key}.tagline`),
    intro: t(`experiences.${x.key}.intro`),
    customize: t(`experiences.${x.key}.customize`),
    steps: t.raw(`experiences.${x.key}.steps`) as LayoverExperience['steps'],
  }))
  const modes = t.raw('modes') as string[]
  const info = t.raw('info') as string[]
  const faq = t.raw('faq') as { q: string; a: string }[]
  const bookItems = t.raw('bookItems') as string[]
  const whatsappDigits = site.phones[0].href.replace(/\D/g, '')

  return (
    <>
      <PageHero image="addis-skyline-aerial" kicker={t('kicker')} title={t('title')} lede={t('lede')} crumbs={[{ label: tn('home'), href: '/' }, { label: tn('layover') }]}>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={{ pathname: '/contact', query: { tour: 'layover' }, hash: 'plan' }}>{t('ctaPlan')}</ButtonLink>
          <a href="#experiences" className={buttonClass('glass')}>
            {t('ctaTimes')}
          </a>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-cream/85">
          {modes.map((m) => (
            <li key={m} className="rounded-full border border-cream/25 px-3 py-1.5 backdrop-blur">
              {m}
            </li>
          ))}
        </ul>
      </PageHero>

      <section id="experiences" className="container-x scroll-mt-24 py-20 sm:py-28">
        <SectionHeader align="center" kicker={t('pickerKicker')} title={t('pickerTitle')} lede={t('pickerLede')} />
        <LayoverPicker
          experiences={experiences}
          labels={{ yourExperience: t('yourExperience'), itinerary: t('itinerary'), stop: t.raw('stop') as string, customize: t('customize'), book: t('book') }}
        />
      </section>

      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <SectionHeader kicker={t('extrasKicker')} title={t('extrasTitle')} lede={t('extrasLede')} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EXTRAS.map(({ key, Icon }, i) => (
              <Reveal as="li" key={key} delay={(i % 3) * 70} className="flex gap-5 rounded-[1.75rem] bg-sand p-7">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sun text-night">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-serif text-xl leading-tight">{t(`extras.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t(`extras.${key}.body`)}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-night py-20 text-cream sm:py-28">
        <div className="container-x">
          <SectionHeader tone="dark" kicker={t('pickupKicker')} title={t('pickupTitle')} lede={t('pickupLede')} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PICKUP.map(({ key, From, To }, i) => (
              <Reveal as="li" key={key} delay={i * 70} className="rounded-[1.75rem] border border-cream/10 bg-cream/[0.04] p-7">
                <span className="flex items-center gap-2 text-night">
                  <span className="grid size-11 place-items-center rounded-full bg-sun"><From className="size-5" /></span>
                  <span className="h-px w-6 bg-cream/30" />
                  <span className="grid size-11 place-items-center rounded-full bg-cream"><To className="size-5" /></span>
                </span>
                <h3 className="mt-6 font-serif text-2xl leading-tight">{t(`pickup.${key}.title`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-cream/70">{t(`pickup.${key}.body`)}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x grid gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="kicker text-muted">{t('infoKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('infoTitle')}</h2>
          <ul className="mt-8 space-y-4">
            {info.map((x) => (
              <li key={x} className="flex gap-3 leading-relaxed">
                <Check className="mt-1 size-4 shrink-0 text-sun-deep" />
                {x}
              </li>
            ))}
          </ul>
          <p className="mt-8 rounded-2xl bg-sun p-6 font-medium leading-relaxed text-night">{t('infoNote')}</p>
        </Reveal>
        <Reveal>
          <p className="kicker text-muted">{t('faqKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('faqTitle')}</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faq.map((f, i) => (
              <details key={i} className="group py-5" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl leading-snug [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="container-x pb-20 sm:pb-28">
        <Reveal className="grid gap-10 rounded-[2rem] bg-night p-8 text-cream sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <p className="kicker text-cream/70">{t('bookKicker')}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('bookTitle')}</h2>
            <p className="mt-5 leading-relaxed text-cream/75">{t('bookLede')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={{ pathname: '/contact', query: { tour: 'layover' }, hash: 'plan' }}>{t('enquire')}</ButtonLink>
              <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer" className={buttonClass('glass')}>
                <MessageCircle className="size-4" />
                {t('whatsapp')}
              </a>
              <a href={`mailto:${site.email}`} className={buttonClass('glass')}>
                <Mail className="size-4" />
                {t('email')}
              </a>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cream/60">{t('bookShare')}</p>
            <ul className="mt-4 space-y-3">
              {bookItems.map((x) => (
                <li key={x} className="flex gap-3 text-cream/85">
                  <Check className="mt-0.5 size-5 shrink-0 text-sun" />
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-cream/60">
              {site.email} · {site.phones[0].display}
            </p>
          </div>
        </Reveal>
      </section>
    </>
  )
}
