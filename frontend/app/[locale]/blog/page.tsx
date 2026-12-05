import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server'
import { blogCategories, getPosts, type BlogCategory } from '@/lib/content'
import { alternates, socialMetadata } from '@/lib/seo'
import { PageHero } from '@/components/ui/PageHero'
import { BlogExplorer, type BlogCard } from '@/features/blog/BlogExplorer'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Blog' })
  const title = t('metaTitle')
  const description = t('lede')
  return { title, description, alternates: alternates(locale, '/blog'), ...socialMetadata(locale, '/blog', { title, description }) }
}

export default async function BlogIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('Blog')
  const tn = await getTranslations('Nav')
  const tc = await getTranslations('Common')
  const format = await getFormatter()
  const posts = getPosts(locale)

  // Only the fields used by the client-side explorer go to the browser.
  const cards: BlogCard[] = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    cover: post.cover,
    excerpt: post.excerpt,
    category: post.category,
    meta: `${format.dateTime(new Date(post.date), { dateStyle: 'long' })} · ${t('minutes', { n: post.readingMinutes })}`,
  }))
  const byCategory = <T,>(f: (category: BlogCategory) => T) =>
    Object.fromEntries(blogCategories.map((category) => [category, f(category)])) as Record<BlogCategory, T>

  return (
    <>
      <PageHero image="meskel-square-aerial" kicker={t('kicker')} title={t('title')} lede={t('lede')} crumbs={[{ label: tn('home'), href: '/' }, { label: tn('blog') }]} />
      <section className="container-x py-16 sm:py-24">
        <BlogExplorer
          posts={cards}
          labels={{
            all: t('all'),
            empty: t('empty'),
            readMore: tc('readMore'),
            categories: byCategory((category) => t(`categories.${category}`)),
            counts: byCategory((category) => t('count', { n: posts.filter((post) => post.category === category).length })),
          }}
        />
      </section>
    </>
  )
}
