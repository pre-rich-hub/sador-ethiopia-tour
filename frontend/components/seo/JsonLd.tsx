import { site } from '@/content/site'
import type { Tour } from '@/lib/content'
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

export function blogPostingLd(post: { title: string; excerpt: string; author: string; date: string; cover: string }, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: absolute(img(post.cover)),
    datePublished: post.date,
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

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  '@id': `${site.url}#organization`,
  name: site.name,
  url: site.url,
  description: 'Locally operated private and tailor-made journeys across Ethiopia.',
  logo: absolute('/brand/sador-logo.png'),
  image: img('lalibela-bete-giorgis-pilgrims'),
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
})

export const tourLd = (tour: Tour, url: string) => ({
  '@context': 'https://schema.org',
  '@type': 'TouristTrip',
  name: tour.title,
  description: tour.teaser,
  url,
  image: img(tour.image),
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
