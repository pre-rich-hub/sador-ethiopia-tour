import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { getAbout } from '@/lib/content'
import { getEditedPage } from '@/features/site/server/pages'
import { img } from '@/lib/images'
import { site } from '@/content/site'
import { alternates, searchDescription, pageImage, socialMetadata } from '@/lib/seo'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Testimonials } from '@/components/sections/Testimonials'
import { PlanCta } from '@/components/sections/PlanCta'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'About' })
  const title = t('metaTitle')
  const description = searchDescription(getAbout(locale).intro[0])
  return { title, description, alternates: alternates(locale, '/about'), ...socialMetadata(locale, '/about', { title, description, image: pageImage('travellers-family', title) }) }
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('About')
  const tn = await getTranslations('Nav')
  const c = (await getEditedPage('about')) ?? getAbout(locale)
  return (
    <>
      <PageHero image="travellers-family" kicker={t('kicker')} title={t('title')} lede={t('lede')} crumbs={[{ label: tn('home'), href: '/' }, { label: tn('aboutLinks.aboutUs') }]} />

      {/* Who we are */}
      <section className="container-x grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <Reveal>
          <p className="kicker text-muted">{t('whoKicker')}</p>
          <p className="mt-6 font-serif text-2xl leading-relaxed sm:text-3xl">{c.intro[0]}</p>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink/80">
            {c.intro.slice(1).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="mt-8 border-l-2 border-sun pl-5 font-serif text-xl italic leading-relaxed">{c.belief}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/tours">{t('ctaTours')}</ButtonLink>
            <ButtonLink href="/ethiopian-heritage-tours" variant="outline">
              {t('ctaFamily')}
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal className="grid grid-cols-2 content-start gap-4">
          <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-[2rem]">
            <Image src={img('travellers-dinner')} alt={t('img1')} fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem]">
            <Image src={img('family-group')} alt="" fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem]">
            <Image src={img('travellers-lalibela')} alt="" fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" />
          </div>
        </Reveal>
      </section>

      {/* Our story */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
            <p className="kicker text-muted">{t('storyKicker')}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('storyTitle')}</h2>
            <blockquote className="mt-10 rounded-[2rem] bg-sun p-8 font-serif text-2xl leading-snug text-night">{c.storyQuote}</blockquote>
          </Reveal>
          <Reveal className="space-y-6 text-lg leading-relaxed text-ink/85">
            {c.story.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Founder */}
      <section className="container-x grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-[2rem]">
          <Image src={img(c.founder.image)} alt={c.founder.name} fill sizes="(max-width:1024px) 90vw, 40vw" className="object-cover object-top" />
        </Reveal>
        <Reveal>
          <p className="kicker text-muted">{t('founderKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{c.founder.name}</h2>
          <p className="mt-2 font-medium text-sun-deep">{c.founder.role}</p>
          <div className="mt-8 space-y-5 leading-relaxed text-ink/85">
            {c.founder.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <blockquote className="mt-8 border-l-2 border-sun pl-5">
            <p className="font-serif text-2xl leading-snug">“{c.founder.philosophy}”</p>
          </blockquote>
          <p className="mt-6 leading-relaxed text-muted">{c.founder.closing}</p>
        </Reveal>
      </section>

      {/* International partners */}
      <section className="bg-night py-20 text-cream sm:py-28">
        <div className="container-x">
          <SectionHeader tone="dark" kicker={t('partnersKicker')} title={t('partnersTitle')} lede={c.partnersIntro} />
          <ul className="grid gap-6 md:grid-cols-3">
            {c.partners.map((p, i) => (
              <Reveal as="li" key={p.name} delay={i * 80} className="flex flex-col overflow-hidden rounded-[1.75rem] border border-cream/10 bg-cream/[0.04]">
                <div className="relative aspect-[4/5]">
                  <Image src={img(p.image)} alt={p.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover object-top" />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-night">
                    <MapPin className="size-3.5" />
                    {p.region}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="font-serif text-2xl leading-tight">{p.name}</h3>
                  <p className="mt-1 text-sm text-cream/60">{p.role}</p>
                  <div className="mt-5 space-y-3 text-sm leading-relaxed text-cream/75">
                    {p.body.map((x, k) => (
                      <p key={k}>{x}</p>
                    ))}
                  </div>
                  {p.company && (
                    <a href={p.company.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-sun hover:underline">
                      {p.company.name}
                      <ArrowUpRight className="size-4" />
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Team + services */}
      <section className="container-x grid gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="kicker text-muted">{t('teamKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('teamTitle')}</h2>
          <p className="mt-6 leading-relaxed text-muted">{c.teamIntro}</p>
          <ul className="mt-10 space-y-7">
            {c.team.map((x) => (
              <li key={x.title} className="flex gap-5">
                <span className="mt-2 size-3 shrink-0 rounded-full bg-sun" />
                <div>
                  <h3 className="font-serif text-xl">{x.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{x.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <p className="kicker text-muted">{t('servicesKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('servicesTitle')}</h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-[2rem] bg-line sm:grid-cols-2">
            {c.services.map((s) => (
              <li key={s.title} className="bg-paper p-6">
                <h3 className="font-serif text-xl">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Heritage & family reunion */}
      <section className="relative overflow-hidden bg-night text-cream">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[22rem]">
            <Image src={img('sador/heritage-visit')} alt={t('heritageTitle')} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <Reveal className="px-5 py-20 sm:px-12 sm:py-24 lg:px-16">
            <p className="kicker text-cream/70">{t('heritageKicker')}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('heritageTitle')}</h2>
            <p className="mt-8 font-serif text-2xl leading-snug">{c.heritage[0]}</p>
            <div className="mt-6 space-y-5 leading-relaxed text-cream/75">
              {c.heritage.slice(1).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="mt-10">
              <ButtonLink href="/ethiopian-heritage-tours">{t('ctaFamily')}</ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why travel with us */}
      <section className="container-x py-20 sm:py-28">
        <SectionHeader kicker={t('whyKicker')} title={t('whyTitle')} />
        <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {c.why.map((x, i) => (
            <Reveal as="li" key={x.title} delay={(i % 4) * 70} className="border-t border-line pt-6">
              <span className="font-serif text-4xl font-light text-sun-deep">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-4 font-serif text-2xl leading-tight">{x.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{x.body}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Mission, vision, values */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal className="rounded-[2rem] bg-sun p-8 text-night sm:p-10">
              <p className="kicker text-night/70 before:bg-night">{t('mission')}</p>
              <p className="mt-5 font-serif text-2xl leading-snug">{c.mission}</p>
            </Reveal>
            <Reveal delay={80} className="rounded-[2rem] bg-night p-8 text-cream sm:p-10">
              <p className="kicker text-cream/70">{t('vision')}</p>
              <p className="mt-5 font-serif text-2xl leading-snug">{c.vision}</p>
            </Reveal>
          </div>
          <h2 className="mt-20 text-center text-4xl leading-tight sm:text-5xl">{t('valuesTitle')}</h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[2rem] bg-line sm:grid-cols-2 lg:grid-cols-3">
            {c.values.map((v) => (
              <li key={v.title} className="bg-sand p-7">
                <h3 className="font-serif text-2xl">{v.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Africa vision + closing */}
      <section className="container-x grid gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="kicker text-muted">{t('africaKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('africaTitle')}</h2>
          <p className="mt-6 leading-relaxed text-muted">{c.africa.body}</p>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-muted">{t('africaPlanned')}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {c.africa.destinations.map((d) => (
              <li key={d} className="rounded-full bg-paper px-4 py-2 text-sm ring-1 ring-line">
                {d}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <p className="kicker text-muted">{t('purposeKicker')}</p>
          <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{t('purposeTitle')}</h2>
          <div className="mt-6 space-y-5 leading-relaxed text-ink/85">
            {c.closing.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="mt-8 font-serif text-2xl">{site.name} — {t('makeMemories')}</p>
        </Reveal>
      </section>

      <Testimonials />
      <PlanCta />
    </>
  )
}
