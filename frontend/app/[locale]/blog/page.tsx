import { Suspense } from 'react'
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server'
import { blogCategories, posts, type BlogCategory } from '@/lib/content'
import { alternates } from '@/lib/seo'
import { PageHero } from '@/components/ui/PageHero'
import { BlogExplorer, type BlogCard } from '@/features/blog/BlogExplorer'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Blog' })
  return { title: t('metaTitle'), description: t('lede'), alternates: alternates(locale, '/blog') }
}

export default async function BlogIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('Blog')
  const tn = await getTranslations('Nav')
  const tc = await getTranslations('Common')
  const format = await getFormatter()

  // Only what the cards show goes to the client, not the full article bodies.
  const cards: BlogCard[] = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    cover: p.cover,
    excerpt: p.excerpt,
    category: p.category,
    meta: `${format.dateTime(new Date(p.date), { dateStyle: 'long' })} · ${t('minutes', { n: p.readingMinutes })}`,
  }))
  const byCategory = <T,>(f: (c: BlogCategory) => T) => Object.fromEntries(blogCategories.map((c) => [c, f(c)])) as Record<BlogCategory, T>

  return (
    <>
      <PageHero image="meskel-square-aerial" kicker={t('kicker')} title={t('title')} lede={t('lede')} crumbs={[{ label: tn('home'), href: '/' }, { label: tn('blog') }]} />
      <section className="container-x py-16 sm:py-24">
        <Suspense>
          <BlogExplorer
            posts={cards}
            labels={{
              all: t('all'),
              empty: t('empty'),
              readMore: tc('readMore'),
              categories: byCategory((c) => t(`categories.${c}`)),
              counts: byCategory((c) => t('count', { n: posts.filter((p) => p.category === c).length })),
            }}
          />
        </Suspense>
      </section>
    </>
  )
}
