import { routing } from '@/i18n/routing'
import { site } from '@/content/site'

const ogLocales: Record<string, string> = { en: 'en_US', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', es: 'es_ES' }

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
  }
}

export const absolute = (path: string) => new URL(path, site.url).toString()

/** Keep metadata summaries concise while preserving the full page copy. */
export function searchDescription(text: string, maxLength = 170) {
  const clean = text.replace(/\s+/g, ' ').trim()
  const sentenceEnd = clean.search(/(?<=[.!?])\s/)
  const sentence = sentenceEnd >= 90 ? clean.slice(0, sentenceEnd) : clean
  if (sentence.length <= maxLength) return sentence
  const shortened = sentence.slice(0, maxLength - 1)
  const boundary = shortened.lastIndexOf(' ')
  return `${shortened.slice(0, boundary > 120 ? boundary : maxLength - 1).trimEnd()}…`
}

export function openGraph(locale: string, options: { title?: string; description?: string; image?: string; type?: 'website' | 'article'; publishedTime?: string; authors?: string[] } = {}) {
  const { title, description, image, type = 'website', publishedTime, authors } = options
  return {
    siteName: site.name,
    locale: ogLocales[locale] ?? ogLocales.en,
    type,
    ...(title && { title }),
    ...(description && { description: searchDescription(description) }),
    ...(image && { images: [image] }),
    ...(type === 'article' && publishedTime && { publishedTime }),
    ...(type === 'article' && authors && { authors }),
  }
}

export function twitterCard(options: { title?: string; description?: string; image?: string } = {}) {
  return {
    card: 'summary_large_image' as const,
    ...(options.title && { title: options.title }),
    ...(options.description && { description: searchDescription(options.description) }),
    ...(options.image && { images: [options.image] }),
  }
}
