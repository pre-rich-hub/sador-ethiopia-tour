'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { Tour } from '@/lib/admin/types'
import { adminButtonClass } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { DataTable } from './DataTable'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { PageHeader } from './PageHeader'
import { Pagination } from './Pagination'
import { useToast } from './Toast'

const columns = [
  { key: 'mainImage', label: '', kind: 'image' as const },
  { key: 'name', label: 'Tour' },
  { key: 'destination.name', label: 'Destination' },
  { key: 'days', label: 'Days' },
  { key: 'adultPrice', label: 'Adult price' },
  { key: 'isFeatured', label: 'Featured', kind: 'bool' as const },
]

export function TourList() {
  const { notify } = useToast()
  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<Tour | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setTours(await apiFetch<Tour[]>('/admin/tours'))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function remove() {
    if (!pending) return
    setBusy(true)
    try {
      await apiFetch<null>(`/admin/tours/${pending.id}`, { method: 'DELETE' })
      const remaining = tours.filter((tour) => tour.id !== pending.id)
      setTours(remaining)
      setPage((current) => Math.min(current, Math.max(1, Math.ceil(remaining.length / 10))))
      notify('Tour deleted')
      setPending(null)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Tours"
        description="Create and edit the itineraries visitors can book."
        actions={<Link href="/admin/tours/new" className={adminButtonClass()}><Plus className="size-4" /> Add tour</Link>}
      />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : tours.length === 0 ? (
        <EmptyState message="No tours yet. Create the first itinerary." />
      ) : (
        <Card className="p-0 sm:p-0">
          <DataTable
            rows={tours.slice((page - 1) * 10, page * 10)}
            columns={columns}
            actions={(tour) => (
              <span className="inline-flex gap-2">
                <Link href={`/admin/tours/${tour.id}`} className="rounded-full p-2 text-muted hover:bg-sand-deep hover:text-ink" aria-label="Edit tour">
                  <Pencil className="size-4" />
                </Link>
                <button type="button" onClick={() => setPending(tour)} className="rounded-full p-2 text-muted hover:bg-clay/10 hover:text-clay" aria-label="Delete tour">
                  <Trash2 className="size-4" />
                </button>
              </span>
            )}
          />
          <div className="px-4 pb-4 sm:px-6 sm:pb-6">
            <Pagination page={page} pageSize={10} total={tours.length} onChange={setPage} />
          </div>
        </Card>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title="Delete tour?"
        message={`"${pending?.name ?? ''}" and its gallery images will be removed.`}
        busy={busy}
        onConfirm={() => void remove()}
        onCancel={() => setPending(null)}
      />
      <p className="mt-4 text-xs text-muted">Need to reorder something? Use Gallery from the sidebar.</p>
    </>
  )
}
