'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import { formatDate } from '@/lib/admin/format'
import type { Contact } from '@/lib/admin/types'
import { AdminButton, adminButtonClass } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { DataTable } from './DataTable'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { Field } from './Field'
import { PageHeader } from './PageHeader'
import { Pagination } from './Pagination'
import { useToast } from './Toast'

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'message', label: 'Message' },
  { key: 'createdAt', label: 'Received', kind: 'date' as const },
]

export function ContactList() {
  const { notify } = useToast()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<Contact | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setContacts(await apiFetch<Contact[]>('/admin/contacts'))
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
      await apiFetch<null>(`/admin/contacts/${pending.id}`, { method: 'DELETE' })
      const remaining = contacts.filter((item) => item.id !== pending.id)
      setContacts(remaining)
      setPage((current) => Math.min(current, Math.max(1, Math.ceil(remaining.length / 10))))
      notify(`Message #${pending.id} deleted`)
      setPending(null)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Contacts" description="Messages sent through the contact form." />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : contacts.length === 0 ? (
        <EmptyState message="No contact messages yet." />
      ) : (
        <Card className="p-0 sm:p-0">
          <DataTable
            rows={contacts.slice((page - 1) * 10, page * 10)}
            columns={columns}
            actions={(contact) => (
              <span className="inline-flex items-center gap-3">
                <Link href={`/admin/contacts/${contact.id}`} className="text-xs font-semibold text-clay hover:underline">Reply</Link>
                <button type="button" onClick={() => setPending(contact)} aria-label={`Delete message ${contact.id}`} className="rounded-full p-2 text-muted hover:bg-clay/10 hover:text-clay"><Trash2 className="size-4" /></button>
              </span>
            )}
          />
          <div className="px-4 pb-4 sm:px-6 sm:pb-6">
            <Pagination page={page} pageSize={10} total={contacts.length} onChange={setPage} />
          </div>
        </Card>
      )}
      <ConfirmDialog open={Boolean(pending)} title="Delete message?" message={`Message #${pending?.id ?? ''} will be removed.`} busy={busy} onConfirm={() => void remove()} onCancel={() => setPending(null)} />
    </>
  )
}

export function ContactDetail({ id }: { id: string }) {
  const router = useRouter()
  const { notify } = useToast()
  const [contact, setContact] = useState<Contact | null>(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setContact(await apiFetch<Contact>(`/admin/contacts/${id}`))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { void load() }, [load])

  async function reply() {
    if (!subject.trim() || !message.trim()) {
      notify('Add a subject and a message', 'error')
      return
    }
    setSending(true)
    try {
      await apiFetch<null>(`/admin/contacts/${id}/reply`, { method: 'POST', body: { subject, message } })
      notify('Reply sent')
      setSubject('')
      setMessage('')
    } catch (cause) {
      setError(errorMessage(cause))
      notify(errorMessage(cause), 'error')
    } finally {
      setSending(false)
    }
  }

  async function remove() {
    try {
      await apiFetch<null>(`/admin/contacts/${id}`, { method: 'DELETE' })
      notify('Message deleted')
      router.push('/admin/contacts')
    } catch (cause) {
      notify(errorMessage(cause), 'error')
      setPending(false)
    }
  }

  return (
    <>
      <PageHeader title={`Message #${id}`} description="Read the enquiry and send a reply." actions={<Link href="/admin/contacts" className={adminButtonClass('secondary')}><ArrowLeft className="size-4" /> Back</Link>} />
      {loading ? <LoadingState /> : error && !contact ? <ErrorState message={error} onRetry={() => void load()} /> : contact && (
        <>
          <Card>
            <div className="mb-5 flex flex-wrap gap-6 text-sm">
              <span><span className="kicker text-muted mr-2">From</span>{contact.name}</span>
              <span><span className="kicker text-muted mr-2">Email</span><a href={`mailto:${contact.email}`} className="text-clay hover:underline">{contact.email}</a></span>
              <span><span className="kicker text-muted mr-2">Received</span>{formatDate(contact.createdAt)}</span>
            </div>
            <p className="whitespace-pre-wrap border-t border-line pt-5 text-sm leading-relaxed text-ink">{contact.message}</p>
          </Card>
          <Card title="Reply by email" description="Requires EMAIL_ENABLED and configured SMTP or Resend on the API." className="mt-6">
            <div className="grid gap-5">
              <Field name="subject" label="Subject" value={subject} onChange={setSubject} required />
              <Field name="reply" label="Message" type="textarea" value={message} onChange={setMessage} required />
              {error && <p role="alert" className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p>}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <AdminButton onClick={() => void reply()} disabled={sending}>{sending ? 'Sending...' : 'Send reply'}</AdminButton>
              <AdminButton variant="danger" onClick={() => setPending(true)}><Trash2 className="size-4" /> Delete message</AdminButton>
            </div>
          </Card>
        </>
      )}
      <ConfirmDialog open={pending} title="Delete message?" message="This cannot be undone." onConfirm={() => void remove()} onCancel={() => setPending(false)} />
    </>
  )
}
