import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { activities, getPlaces, getTours, posts } from '@/lib/content'
import { regions } from '@/content/regions'
import { absolute, localePath } from '@/lib/seo'

const sitemapUrl = (path: string) => absolute(path).replace(/\/$/, '')

type SitemapEntry = { path: string; lastModified?: string }

export default function sitemap(): MetadataRoute.Sitemap {
  // Blog posts are the only content with real publication dates, so they are
  // the only pages that carry lastModified; everything else omits it rather
  // than claiming a build-time date.
  const latestPost = posts.reduce((latest, p) => (p.date > latest ? p.date : latest), '')
  const entries: SitemapEntry[] = [
    { path: '/' }, { path: '/tours' }, { path: '/destinations' }, { path: '/activities' },
    { path: '/unesco-world-heritage-sites' }, { path: '/about-ethiopia' }, { path: '/ethiopian-heritage-tours' },
    { path: '/about' }, { path: '/contact' }, { path: '/blog', lastModified: latestPost || undefined },
    { path: '/terms' }, { path: '/car-rental' }, { path: '/layover-tours' },
    ...getTours('en').map((t) => ({ path: `/tours/${t.slug}` })),
    ...regions.map((r) => ({ path: `/destinations/${r.slug}` })),
    ...getPlaces('en').map((p) => ({ path: `/destinations/${p.region}/${p.slug}` })),
    ...activities.map((a) => ({ path: `/activities/${a.slug}` })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastModified: p.date })),
  ]

  // One entry per path with xhtml:link alternates keeps the sitemap compact
  // while still declaring every locale; each locale URL is self-canonical.
  return entries.map(({ path, lastModified }) => ({
    url: sitemapUrl(localePath(routing.defaultLocale, path)),
    ...(lastModified && { lastModified }),
    alternates: { languages: Object.fromEntries([
      ...routing.locales.map((l) => [l, sitemapUrl(localePath(l, path))]),
      ['x-default', sitemapUrl(localePath(routing.defaultLocale, path))],
    ]) },
  }))
}
