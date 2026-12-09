import { site } from '@/content/site'
import type { BlogPost, Tour } from '@/lib/content'
import { absolute } from '@/lib/seo'
import { img } from '@/lib/images'

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

function organization() {
  return {
    '@type': 'TravelAgency',
    '@id': `${site.url}#organization`,
    name: site.name,
    url: site.url,
    description: 'Locally operated private and tailor-made journeys across Ethiopia.',
    logo: { '@type': 'ImageObject', url: absolute('/brand/sador-logo.png') },
    image: absolute(img('lalibela-bete-giorgis-pilgrims')),
    email: site.email,
    telephone: site.phones[0].display,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phones[0].display,
      email: site.email,
      contactType: 'customer service',
    },
    areaServed: { '@type': 'Country', name: 'Ethiopia' },
    founder: { '@type': 'Person', name: site.founder },
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.line1,
      addressLocality: site.address.city,
      addressCountry: 'ET',
    },
    sameAs: site.social.map((s) => s.href),
  }
}

function website() {
  return {
    '@type': 'WebSite',
    '@id': `${site.url}#website`,
    name: site.name,
    url: site.url,
    publisher: { '@id': `${site.url}#organization` },
  }
}

/** Site-wide graph: the travel agency and the website it publishes. */
export const siteLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [organization(), website()],
})

export function itemListLd(name: string, items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  }
}

export function blogPostingLd(post: BlogPost, url: string, locale: string) {
  const wordCount = post.blocks.reduce(
    (total, block) => total + (block.type === 'img' ? 0 : block.text.split(/\s+/).filter(Boolean).length),
    0,
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: absolute(img(post.cover)),
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    inLanguage: locale,
    wordCount,
    timeRequired: `PT${post.readingMinutes}M`,
    author: { '@type': 'Person', name: post.author },
    publisher: {
      '@type': 'Organization',
      '@id': `${site.url}#organization`,
      name: site.name,
      url: site.url,
      logo: { '@type': 'ImageObject', url: absolute('/brand/sador-logo.png') },
    },
    mainEntityOfPage: url,
  }
}

export const tourLd = (tour: Tour, url: string) => ({
  '@context': 'https://schema.org',
  '@type': 'TouristTrip',
  name: tour.title,
  description: tour.teaser,
  url,
  image: absolute(img(tour.image)),
  provider: { '@id': `${site.url}#organization` },
  itinerary: {
    '@type': 'ItemList',
    itemListElement: tour.itinerary.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title })),
  },
  ...(tour.price && {
    offers: {
      '@type': 'Offer',
      price: tour.price.fromUsd,
      priceCurrency: 'USD',
      url,
      offeredBy: { '@id': `${site.url}#organization` },
    },
  }),
})

type AttractionOptions = {
  name: string
  description: string
  image: string
  url: string
  region?: string
  containedIn?: { name: string; url: string }
}

export function touristAttractionLd({ name, description, image, url, region, containedIn }: AttractionOptions) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name,
    description,
    image: absolute(img(image)),
    url,
    address: {
      '@type': 'PostalAddress',
      ...(region && { addressRegion: region }),
      addressCountry: 'ET',
    },
    ...(containedIn && {
      containedInPlace: { '@type': 'TouristDestination', name: containedIn.name, url: containedIn.url },
    }),
  }
}

export function touristDestinationLd({ name, description, image, url }: { name: string; description: string; image: string; url: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name,
    description,
    image: absolute(img(image)),
    url,
    address: { '@type': 'PostalAddress', addressCountry: 'ET' },
  }
}
