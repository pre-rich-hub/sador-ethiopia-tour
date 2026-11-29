'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import { formatDate } from '@/lib/admin/format'
import type { Booking, BookingStatus } from '@/lib/admin/types'
import { AdminButton, adminButtonClass } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { DataTable } from './DataTable'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { Field } from './Field'
import { PageHeader } from './PageHeader'
import { Pagination } from './Pagination'
import { StatusBadge } from './StatusBadge'
import { useToast } from './Toast'

const statuses: BookingStatus[] = ['Pending', 'Confirmed', 'Cancelled', 'Completed']

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'fullName', label: 'Guest' },
  { key: 'tour.name', label: 'Tour' },
  { key: 'chosenDate', label: 'Date', kind: 'date' as const },
  { key: 'adults', label: 'Adults' },
  { key: 'children', label: 'Children' },
  { key: 'status', label: 'Status' },
]

export function BookingList() {
  const { notify } = useToast()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<Booking | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setBookings(await apiFetch<Booking[]>('/admin/bookings'))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function changeStatus(booking: Booking, status: string) {
    try {
      const updated = await apiFetch<Booking>(`/admin/bookings/${booking.id}/status`, {
        method: 'PUT',
        body: { status },
      })
      setBookings((current) => current.map((item) => item.id === booking.id ? updated : item))
      notify(`Booking #${booking.id} set to ${status}`)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
      await load()
    }
  }

  async function remove() {
    if (!pending) return
    setBusy(true)
    try {
      await apiFetch<null>(`/admin/bookings/${pending.id}`, { method: 'DELETE' })
      const remaining = bookings.filter((item) => item.id !== pending.id)
      setBookings(remaining)
      setPage((current) => Math.min(current, Math.max(1, Math.ceil(remaining.length / 10))))
      notify(`Booking #${pending.id} deleted`)
      setPending(null)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Bookings" description="Review enquiries and update their status." />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : bookings.length === 0 ? (
        <EmptyState message="No bookings have come in yet." />
      ) : (
        <Card className="p-0 sm:p-0">
          <DataTable
            rows={bookings.slice((page - 1) * 10, page * 10)}
            columns={columns}
            actions={(booking) => (
              <span className="inline-flex items-center gap-3">
                <StatusBadge status={booking.status} />
                <select
                  aria-label={`Change status of booking ${booking.id}`}
                  className="rounded-full border border-line bg-paper px-3 py-1 text-xs"
                  value={booking.status}
                  onChange={(event) => void changeStatus(booking, event.target.value)}
                >
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
                <Link href={`/admin/bookings/${booking.id}`} className="text-xs font-semibold text-clay hover:underline">View</Link>
                <button type="button" onClick={() => setPending(booking)} aria-label={`Delete booking ${booking.id}`} className="rounded-full p-2 text-muted hover:bg-clay/10 hover:text-clay"><Trash2 className="size-4" /></button>
              </span>
            )}
          />
          <div className="px-4 pb-4 sm:px-6 sm:pb-6">
            <Pagination page={page} pageSize={10} total={bookings.length} onChange={setPage} />
          </div>
        </Card>
      )}
      <ConfirmDialog open={Boolean(pending)} title="Delete booking?" message={`Booking #${pending?.id ?? ''} will be removed.`} busy={busy} onConfirm={() => void remove()} onCancel={() => setPending(null)} />
    </>
  )
}

export function BookingDetail({ id }: { id: string }) {
  const router = useRouter()
  const { notify } = useToast()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setBooking(await apiFetch<Booking>(`/admin/bookings/${id}`))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { void load() }, [load])

  async function update(status: string) {
    try {
      setBooking(await apiFetch<Booking>(`/admin/bookings/${id}/status`, { method: 'PUT', body: { status } }))
      notify(`Status updated to ${status}`)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    }
  }

  async function remove() {
    setBusy(true)
    try {
      await apiFetch<null>(`/admin/bookings/${id}`, { method: 'DELETE' })
      notify('Booking deleted')
      router.push('/admin/bookings')
    } catch (cause) {
      notify(errorMessage(cause), 'error')
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title={`Booking #${id}`} description="Guest details and booking status." actions={<Link href="/admin/bookings" className={adminButtonClass('secondary')}><ArrowLeft className="size-4" /> Back</Link>} />
      {loading ? <LoadingState /> : error || !booking ? <ErrorState message={error || 'Booking not found'} onRetry={() => void load()} /> : (
        <Card>
          <div className="mb-6 flex items-center gap-3">
            <StatusBadge status={booking.status} />
            <span className="text-sm text-muted">Received {formatDate(booking.createdAt)}</span>
          </div>
          <dl className="grid gap-5 sm:grid-cols-2">
            {[
              ['Guest', booking.fullName], ['Email', booking.email], ['Phone', booking.phone],
              ['Country', booking.country], ['Tour', booking.tour?.name ?? '—'],
              ['Chosen date', formatDate(booking.chosenDate)], ['Adults', String(booking.adults)],
              ['Children', String(booking.children)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="kicker text-muted">{label}</dt>
                <dd className="mt-1 text-sm text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 max-w-xs">
            <Field name="status" label="Status" type="select" value={booking.status} options={statuses.map((status) => ({ value: status, label: status }))} onChange={(value) => void update(String(value))} />
          </div>
          <AdminButton variant="danger" className="mt-8" onClick={() => setPending(true)}><Trash2 className="size-4" /> Delete booking</AdminButton>
        </Card>
      )}
      <ConfirmDialog open={pending} title="Delete booking?" message="This cannot be undone." busy={busy} onConfirm={() => void remove()} onCancel={() => setPending(false)} />
    </>
  )
}
