import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import { DocumentShell } from '@/components/layout/DocumentShell'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FloatingActions } from '@/components/layout/FloatingActions'
import { RevealObserver } from '@/components/ui/RevealObserver'
import { site } from '@/content/site'
import { img } from '@/lib/images'
import { openGraph, twitterCard } from '@/lib/seo'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Meta' })
  return {
    title: { default: t('title'), template: `%s · ${site.name}` },
    description: t('description'),
    openGraph: openGraph(locale, { image: img('lalibela-bete-giorgis-pilgrims') }),
    twitter: twitterCard({ description: t('description'), image: img('lalibela-bete-giorgis-pilgrims') }),
  }
}

const CLIENT_NAMESPACES = ['Common', 'Nav', 'Regions', 'Categories', 'Footer', 'Tours', 'Enquiry', 'Gallery', 'Assistant'] as const

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const all = await getMessages()
  // Client components only need these namespaces; the rest render on the server.
  const messages = {
    ...Object.fromEntries(CLIENT_NAMESPACES.map((k) => [k, all[k]])),
    Home: { hero: all.Home.hero, styles: all.Home.styles, reviews: all.Home.reviews },
  }
  const t = await getTranslations('Common')

  return (
    <DocumentShell lang={locale}>
      <NextIntlClientProvider messages={messages}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-night focus:px-5 focus:py-3 focus:text-sm focus:text-cream"
        >
          {t('skip')}
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <FloatingActions />
        <RevealObserver />
      </NextIntlClientProvider>
    </DocumentShell>
  )
}
