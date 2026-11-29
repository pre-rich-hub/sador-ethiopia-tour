'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { BlockedDate } from '@/lib/admin/types'
import { AdminButton } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { Field } from './Field'
import { useToast } from './Toast'

export function BlockedDates({ tourId }: { tourId: number }) {
  const { notify } = useToast()
  const [dates, setDates] = useState<BlockedDate[]>([])
  const [date, setDate] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<BlockedDate | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDates(await apiFetch<BlockedDate[]>(`/admin/tours/${tourId}/blocked-dates`))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [tourId])

  useEffect(() => { void load() }, [load])

  async function add() {
    if (!date) {
      notify('Choose a date first', 'error')
      return
    }
    setBusy(true)
    try {
      const result = await apiFetch<{ count: number }>(`/admin/tours/${tourId}/blocked-dates`, {
        method: 'POST',
        body: { dates: [date], reason: reason || undefined },
      })
      notify(`${result?.count ?? 1} blocked date added`)
      setDate('')
      setReason('')
      await load()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!pending) return
    setBusy(true)
    try {
      await apiFetch<null>(`/admin/tours/${tourId}/blocked-dates/${pending.id}`, { method: 'DELETE' })
      setDates((current) => current.filter((item) => item.id !== pending.id))
      notify('Blocked date removed')
      setPending(null)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="Blocked dates" description="Dates when this tour cannot be booked.">
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="blocked-date" label="Date" type="text" value={date} onChange={setDate} placeholder="YYYY-MM-DD" help="Use the format 2026-12-24" />
            <Field name="blocked-reason" label="Reason" type="text" value={reason} onChange={setReason} placeholder="Private group" />
          </div>
          <AdminButton className="mt-4" onClick={() => void add()} disabled={busy}>
            <Plus className="size-4" /> {busy ? 'Adding...' : 'Add blocked date'}
          </AdminButton>
          <div className="mt-6">
            {dates.length === 0 ? <EmptyState message="No blocked dates for this tour." /> : (
              <ul className="divide-y divide-line rounded-2xl border border-line">
                {dates.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                    <span className="font-medium">{item.date}</span>
                    <span className="text-muted">{item.reason || 'No reason given'}</span>
                    <button
                      type="button"
                      onClick={() => setPending(item)}
                      className="ml-auto rounded-full p-2 text-muted hover:bg-clay/10 hover:text-clay"
                      aria-label={`Remove ${item.date}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title="Remove blocked date?"
        message={`${pending?.date ?? ''} will become bookable again.`}
        busy={busy}
        confirmLabel="Remove"
        onConfirm={() => void remove()}
        onCancel={() => setPending(null)}
      />
    </Card>
  )
}
