'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { DashboardStats } from '@/lib/admin/types'
import { formatDate } from '@/lib/admin/format'
import { Card } from './Card'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { PageHeader } from './PageHeader'

const cards = [
  ['tours', 'Tours', '/admin/tours'],
  ['destinations', 'Destinations', '/admin/destinations'],
  ['bookings', 'Bookings', '/admin/bookings'],
  ['contacts', 'Contacts', '/admin/contacts'],
  ['testimonials', 'Testimonials', '/admin/testimonials'],
  ['subscribers', 'Subscribers', '/admin/subscribers'],
  ['galleryImages', 'Gallery images', '/admin/gallery'],
  ['blogPosts', 'Blog posts', '/admin/blog'],
] as const

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setStats(await apiFetch<DashboardStats>('/admin/dashboard/stats'))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  return (
    <>
      <PageHeader title="Dashboard" description="A live snapshot of the site Sador runs." />
      {loading ? <LoadingState label="Loading dashboard stats..." /> : error || !stats ? (
        <ErrorState message={error || 'No stats available'} onRetry={() => void load()} />
      ) : (
        <div className="space-y-8">
          <p className="flex items-center gap-2 text-sm text-acacia" role="status">
            <CheckCircle2 className="size-4" aria-hidden /> Stats loaded
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(([key, label, href]) => (
              <Link key={key} href={href} className="rounded-3xl border border-line bg-paper p-5 transition-colors hover:border-sun">
                <span className="kicker text-muted">{label}</span>
                <span className="mt-3 block font-serif text-4xl text-ink">{stats.totals[key]}</span>
              </Link>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Bookings, last 30 days" description="One bar per day, including days with no bookings.">
              {stats.bookingTrends.length === 0 ? <EmptyState message="No booking trend data yet." /> : (
                <div>
                  <div className="flex h-44 items-end gap-1">
                    {stats.bookingTrends.map((point) => (
                      <div
                        key={point.date}
                        title={`${point.date}: ${point.count}`}
                        className="min-w-0 flex-1 rounded-t-sm bg-sun"
                        style={{ height: `${Math.max(3, (point.count / Math.max(1, ...stats.bookingTrends.map((p) => p.count))) * 100)}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-muted">
                    <span>{formatDate(stats.bookingTrends[0]?.date)}</span>
                    <span>Today</span>
                  </div>
                </div>
              )}
            </Card>
            <Card title="Most booked tours" description="Ranked by bookings on record.">
              {stats.topTours.length === 0 ? <EmptyState message="No tours have bookings yet." /> : (
                <ol className="space-y-3">
                  {stats.topTours.map((tour) => (
                    <li key={tour.id} className="flex items-center justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
                      <Link href={`/admin/tours/${tour.id}`} className="text-sm font-medium text-ink hover:text-clay">{tour.name}</Link>
                      <span className="rounded-full bg-sand-deep px-3 py-1 text-xs text-muted">{tour.bookingCount}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
