import type { ReactNode } from 'react'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { testimonials, type Testimonial } from '@/content/testimonials'
import { tripadvisor } from '@/content/tripadvisor'
import { google } from '@/content/google'
import { GoogleMark, TripadvisorMark } from '@/components/ui/SocialIcons'
import { img } from '@/lib/images'
import { cn } from '@/lib/cn'
import { ReviewScrollButtons } from './ReviewScrollButtons'

const avatarColours = ['bg-[#7e57c2]', 'bg-acacia', 'bg-clay', 'bg-[#2f6f8f]', 'bg-sun-deep']
// Small destination photos placed between the review cards.
const photos = ['lalibela-bete-giorgis', 'addis-skyline-aerial', 'simien-escarpment', 'gondar-fasil-castle', 'danakil-erta-ale', 'harar-alley', 'gheralta-cliffs', 'axum-stelae-field']

function Stars({ label, className }: { label: string; className?: string }) {
  const [w, h, , , d] = faStar.icon
  return (
    <span className="flex gap-1.5" role="img" aria-label={label}>
      {Array.from({ length: 5 }).map((_, k) => (
        <svg key={k} viewBox={`0 0 ${w} ${h}`} aria-hidden className={cn('fill-[#fbbc05]', className)}>
          <path d={d as string} />
        </svg>
      ))}
    </span>
  )
}

function ReviewCard({
  review,
  index,
  fallback,
  readMore,
  readLess,
  originalReview,
}: {
  review: Testimonial
  index: number
  fallback?: string
  readMore: string
  readLess: string
  originalReview: string
}) {
  return (
    <article className="flex h-full flex-col">
      <header className="flex items-center gap-3.5">
        <span
          className={cn(
            'grid size-14 shrink-0 place-items-center rounded-full text-2xl font-medium text-white',
            avatarColours[index % avatarColours.length],
          )}
        >
          {review.name[0]}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{review.name}</p>
          <p className="truncate text-[0.95rem] text-muted">
            {[review.country, review.trip].filter(Boolean).join(' · ') || fallback}
          </p>
        </div>
      </header>
      <details className="review-disclosure mt-5">
        <summary className="cursor-pointer list-none text-[1.1rem] leading-[1.6] text-ink/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun">
          <blockquote lang={review.lang} className="review-preview line-clamp-4">{review.quote}</blockquote>
          <span className="review-more mt-6 inline-block text-[0.95rem] font-medium text-muted underline-offset-4 hover:text-ink hover:underline">{readMore}</span>
          <span className="review-less mt-6 text-[0.95rem] font-medium text-muted underline-offset-4 hover:text-ink hover:underline">{readLess}</span>
        </summary>
        <blockquote lang={review.lang} className="review-full text-[1.1rem] leading-[1.6] text-ink/90">{review.quote}</blockquote>
      </details>
      <p className="mt-2 text-xs text-muted">{originalReview}</p>
    </article>
  )
}

type Source = 'tripadvisor' | 'google'

/** Both review sites, stacked: each row has its own score on the left and reviews on the right. */
export function Testimonials() {
  return (
    <section className="border-t border-line bg-paper py-20 sm:py-28">
      <div className="container-x space-y-12 sm:space-y-14">
        <ReviewRow source="tripadvisor" />
        <ReviewRow source="google" />
      </div>
    </section>
  )
}

async function ReviewRow({ source }: { source: Source }) {
  const t = await getTranslations('Home.reviews')
  const isGoogle = source === 'google'
  const url = isGoogle ? google.url : tripadvisor.url
  const reviews = isGoogle ? google.reviews : testimonials
  const listId = `${source}-reviews`
  const link = (children: ReactNode) => (
    <a href={url} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 hover:text-sun-deep">
      {children}
    </a>
  )

  return (
    <div className="grid gap-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
      <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">{t('kicker')}</p>
        <p className="mt-5 font-sans text-4xl font-black uppercase tracking-tight sm:text-[2.6rem]">{t('excellent')}</p>
        <Stars label={t('taStars')} className="mt-6 size-12" />
        <p className="mt-7 text-lg">
          {isGoogle
            ? google.reviewCount
              ? t.rich('basedOnGoogle', { count: google.reviewCount, b: link })
              : t.rich('ratedOnGoogle', { rating: google.rating.toFixed(1), b: link })
            : t.rich('basedOn', { count: tripadvisor.reviewCount, b: link })}
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isGoogle ? 'Google' : 'Tripadvisor'}
          className={cn(
            'mt-7 flex size-24 flex-col items-center justify-center gap-1 rounded-2xl text-night transition-transform hover:-translate-y-0.5',
            isGoogle ? 'bg-white ring-1 ring-line' : 'bg-[#34e0a1]',
          )}
        >
          {isGoogle ? <GoogleMark className="size-14 p-1.5" /> : <TripadvisorMark className="size-14" />}
          <span className="text-sm font-semibold tracking-tight">{isGoogle ? 'google' : 'tripadvisor'}</span>
        </a>
      </div>

      <div className="relative min-w-0">
        <ul id={listId} className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-8 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0">
          {reviews.map((review, i) => (
            <li key={review.name} className="flex w-[82vw] shrink-0 snap-start gap-8 sm:w-auto">
              {i > 0 && (
                <div className="relative mt-[7.5rem] hidden size-[7.5rem] shrink-0 overflow-hidden rounded-xl sm:block">
                  <Image src={img(photos[(i - 1 + (isGoogle ? 3 : 0)) % photos.length])} alt="" fill sizes="120px" className="object-cover" />
                </div>
              )}
              <div className="w-full sm:w-[17rem] lg:w-[16.5rem] xl:w-[17.5rem]">
                <ReviewCard
                  review={review}
                  index={i + (isGoogle ? 2 : 0)}
                  fallback={isGoogle ? t('googleReview') : undefined}
                  readMore={t('readMore')}
                  readLess={t('readLess')}
                  originalReview={t('originalReview')}
                />
              </div>
            </li>
          ))}
        </ul>
        <ReviewScrollButtons listId={listId} previousLabel={t('prev')} nextLabel={t('next')} />
      </div>
    </div>
  )
}
