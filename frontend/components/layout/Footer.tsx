import Image from 'next/image'
import { img } from '@/lib/images'
import { useLocale, useTranslations } from 'next-intl'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { site } from '@/content/site'
import { regions } from '@/content/regions'
import { SunArc } from '@/components/ui/SunArc'
import { tourCategories } from '@/lib/content/constants'
import { navAbout } from './nav-data'
import { SocialIcons } from '@/components/ui/SocialIcons'
import { NewsletterForm } from './NewsletterForm'
import { FooterTrust } from './FooterTrust'
import { FooterCol } from './FooterCol'

export function Footer() {
  const t = useTranslations('Footer')
  const locale = useLocale()
  const country = new Intl.DisplayNames([locale], { type: 'region' }).of('ET')
  const tn = useTranslations('Nav')
  const tr = useTranslations('Regions')
  const tc = useTranslations('Categories')
  const year = new Date().getFullYear()

  return (
    // Deep green with the illustrated Ethiopian skyline from the original Sador site along the bottom.
    <footer className="relative overflow-hidden bg-[#032d23] text-cream">
      {/* Lazy responsive image instead of a CSS background: it defers until the
          footer is near the viewport and gets AVIF/WebP from the optimizer. */}
      <Image
        src={img('footer-skyline')}
        alt=""
        width={0}
        height={0}
        sizes="100vw"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[230px] w-full object-cover object-bottom"
      />
      <SunArc className="absolute -right-24 top-40 w-[520px] opacity-[0.07]" />
      <div className="relative border-b border-cream/10">
        <div className="container-x grid items-center gap-8 py-12 lg:grid-cols-[auto_1fr_auto] lg:gap-16">
          <SocialIcons />
          <div>
            <p className="font-serif text-3xl">{t('stayTitle')}</p>
            <p className="mt-2 text-sm text-cream/60">{t('stayBody')}</p>
          </div>
          <NewsletterForm />
        </div>
      </div>
      <div className="container-x relative grid gap-10 pb-12 pt-16 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-12">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/brand/sador-emblem-white.png" alt="" width={472} height={408} className="h-14 w-auto" />
            <Image src="/brand/sador-wordmark-white.png" alt="Sador Ethiopia Tours" width={613} height={200} className="h-11 w-auto" />
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/65">{t('about')}</p>
          <ul className="mt-7 space-y-3 text-sm text-cream/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-cream/70" />
              <span>
                {site.address.city}, {country}
              </span>
            </li>
            {site.phones.map((p) => (
              <li key={p.href} className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-cream/70" />
                <a href={p.href} className="hover:text-cream">
                  {p.display}
                </a>
              </li>
            ))}
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-cream/70" />
              <a href={`mailto:${site.email}`} className="hover:text-cream">
                {site.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="border-t border-cream/10 lg:contents">
        <FooterCol title={tn('destinations')}>
          {[...regions].sort((a, b) => Number(b.slug === 'addis-ababa') - Number(a.slug === 'addis-ababa')).map((r) => (
            <FooterLink key={r.slug} href={`/destinations/${r.slug}`}>
              {tr(`${r.slug}.short`)}
            </FooterLink>
          ))}
        </FooterCol>
        <FooterCol title={tn('tours')}>
          {tourCategories.map((c) => (
            <FooterLink key={c} href={`/tours?style=${c}`}>
              {tc(`${c}.name`)}
            </FooterLink>
          ))}
          <FooterLink href="/layover-tours">{tn('layover')}</FooterLink>
        </FooterCol>
        <FooterCol title={tn('about')}>
          {navAbout.map((a) => (
            <FooterLink key={a.key} href={a.href}>
              {tn(`aboutLinks.${a.key}`)}
            </FooterLink>
          ))}
          <FooterLink href="/contact#plan">{tn('aboutLinks.contact')}</FooterLink>
          <FooterLink href="/activities">{tn('exp.activities')}</FooterLink>
          <FooterLink href="/unesco-world-heritage-sites">{tn('exp.unesco')}</FooterLink>
          <FooterLink href="/ethiopian-heritage-tours">{tn('exp.family')}</FooterLink>
          <FooterLink href="/terms">{t('terms')}</FooterLink>
        </FooterCol>
        </div>
      </div>

      {/* Soft dark fade over the skyline artwork so the bottom lines stay readable. */}
      {/* Mobile: the fade sits behind the text only, leaving the skyline strip below it clear. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-32 h-48 bg-gradient-to-t from-black/60 via-black/35 to-transparent sm:bottom-0 sm:h-44 sm:from-black/85 sm:via-black/55" />
      <div className="container-x relative">
        <FooterTrust />
        <div className="relative flex flex-col gap-2 border-t border-cream/15 py-4 text-sm font-medium text-cream [text-shadow:0_1px_4px_rgb(0_0_0/0.9)] md:flex-row md:items-center md:justify-between">
          <p>{site.address.city}, {country}</p>
          <p>
            © {year} {site.name}. {t('rights')}
          </p>
        </div>
        <p className="relative border-t border-cream/15 py-4 text-center text-sm font-semibold text-cream [text-shadow:0_1px_4px_rgb(0_0_0/0.9)]">
          {t('builtBy')}{' '}
          <a href="https://melba.et" target="_blank" rel="noopener" className="font-bold text-sun underline-offset-4 transition-colors hover:text-cream hover:underline">
            Melba Technology
          </a>
        </p>
        {/* Mobile: leave room so the skyline artwork shows unobstructed under the text. */}
        <div aria-hidden className="h-32 sm:hidden" />
      </div>
    </footer>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-cream/70 transition-colors hover:text-cream">
        {children}
      </Link>
    </li>
  )
}
