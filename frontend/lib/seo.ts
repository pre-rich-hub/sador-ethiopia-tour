import { routing } from '@/i18n/routing'
import { site } from '@/content/site'
import { socialImg } from '@/lib/images'

const ogLocales: Record<string, string> = { en: 'en_US', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', es: 'es_ES' }

export type SocialImage = string | { url: string; alt?: string; width?: number; height?: number }

/** Social card used when a page has no more specific image. */
export const defaultOgImage: SocialImage = pageImage(
  'lalibela-bete-giorgis-pilgrims',
  'Pilgrims at the rock-hewn churches of Lalibela, Ethiopia',
)

/** Link-preview card built from a page's own photo. */
export function pageImage(key: string, alt: string): SocialImage {
  const url = socialImg(key)
  // Local photos retain their original aspect ratio instead of a Cloudinary crop.
  if (url.startsWith('/')) return { url, alt }
  return { url, alt, width: 1200, height: 630 }
}

export function localePath(locale: string, path: string) {
  const clean = path === '/' ? '' : path
  return locale === routing.defaultLocale ? clean || '/' : `/${locale}${clean}`
}

export function alternates(locale: string, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: Object.fromEntries([
      ...routing.locales.map((l) => [l, localePath(l, path)]),
      ['x-default', localePath(routing.defaultLocale, path)],
    ]),
    types: { 'application/rss+xml': '/feed.xml' },
  }
}

export const absolute = (path: string) => new URL(path, site.url).toString()

/** Keep metadata summaries concise while preserving the full page copy. */
export function searchDescription(text: string, maxLength = 160) {
  const clean = text.replace(/\s+/g, ' ').trim()
  const sentenceEnd = clean.search(/(?<=[.!?])\s/)
  const sentence = sentenceEnd >= 90 ? clean.slice(0, sentenceEnd) : clean
  if (sentence.length <= maxLength) return sentence
  const shortened = sentence.slice(0, maxLength - 1)
  const boundary = shortened.lastIndexOf(' ')
  return `${shortened.slice(0, boundary > 120 ? boundary : maxLength - 1).trimEnd()}…`
}

type OpenGraphOptions = {
  title?: string
  description?: string
  image?: SocialImage
  /** Locale-relative path used for `og:url`; keep it equal to the canonical. */
  path?: string
  type?: 'website' | 'article'
  publishedTime?: string
  authors?: string[]
}

export function openGraph(locale: string, options: OpenGraphOptions = {}) {
  const { title, description, image, path, type = 'website', publishedTime, authors } = options
  return {
    siteName: site.name,
    locale: ogLocales[locale] ?? ogLocales.en,
    type,
    ...(path !== undefined && { url: absolute(localePath(locale, path)) }),
    ...(title && { title }),
    ...(description && { description: searchDescription(description) }),
    ...(image && { images: [image] }),
    ...(type === 'article' && publishedTime && { publishedTime }),
    ...(type === 'article' && authors && { authors }),
  }
}

export function twitterCard(options: { title?: string; description?: string; image?: SocialImage } = {}) {
  return {
    card: 'summary_large_image' as const,
    site: site.xHandle,
    ...(options.title && { title: options.title }),
    ...(options.description && { description: searchDescription(options.description) }),
    ...(options.image && { images: [options.image] }),
  }
}

/** Open Graph + Twitter tags for one page, with `og:url` matching its canonical. */
export function socialMetadata(
  locale: string,
  path: string,
  options: Omit<OpenGraphOptions, 'path' | 'image'> & { image?: SocialImage } = {},
) {
  const { title, description, image = defaultOgImage, type, publishedTime, authors } = options
  return {
    openGraph: openGraph(locale, { title, description, image, path, type, publishedTime, authors }),
    twitter: twitterCard({ title, description, image }),
  }
}
