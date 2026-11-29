'use client'

import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { AdminUser } from '@/lib/admin/types'
import { AdminButton } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { Field } from './Field'
import { ImageField } from './ImageField'
import { PageHeader } from './PageHeader'
import { useToast } from './Toast'

export function AccountManager() {
  const { notify } = useToast()
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [picture, setPicture] = useState<File | null>(null)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [confirmPassword, setConfirmPassword] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const user = await apiFetch<AdminUser>('/auth/me')
      setAdmin(user)
      setName(user.name ?? '')
      setEmail(user.email ?? '')
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function saveProfile() {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const form = new FormData()
      form.append('name', name)
      form.append('email', email)
      if (picture) form.append('profilePic', picture)
      const user = await apiFetch<AdminUser>('/auth/profile', { method: 'PUT', body: form })
      setAdmin(user)
      setPicture(null)
      setSuccess('Profile updated')
      notify('Profile updated')
    } catch (cause) {
      setError(errorMessage(cause))
      notify(errorMessage(cause), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function changePassword() {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await apiFetch<null>('/auth/change-password', {
        method: 'PUT',
        body: { oldPassword, newPassword },
      })
      setOldPassword('')
      setNewPassword('')
      setSuccess('Password changed. Other sessions were signed out.')
      notify('Password changed')
    } catch (cause) {
      setError(errorMessage(cause))
      notify(errorMessage(cause), 'error')
    } finally {
      setSaving(false)
      setConfirmPassword(false)
    }
  }

  return (
    <>
      <PageHeader title="Account" description="Update your admin profile and password." />
      {loading ? <LoadingState /> : error && !admin ? <ErrorState message={error} onRetry={() => void load()} /> : !admin ? (
        <EmptyState message="No admin account found for this session." />
      ) : (
        <div className="space-y-8">
          {success && <p role="status" className="flex items-center gap-2 text-sm text-acacia"><CheckCircle2 className="size-4" /> {success}</p>}
          {error && <p role="alert" className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p>}
          <Card title="Profile">
            <div className="grid gap-5 md:grid-cols-2">
              <Field name="name" label="Name" value={name} onChange={setName} />
              <Field name="email" label="Email" value={email} onChange={setEmail} />
              <div className="md:col-span-2">
                <ImageField name="profilePic" label="Profile picture" value={admin.profilePicUrl} onChange={setPicture} />
              </div>
            </div>
            <AdminButton className="mt-6" onClick={() => void saveProfile()} disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</AdminButton>
          </Card>
          <Card title="Change password" description="Your current session stays signed in; other sessions are invalidated.">
            <div className="grid gap-5 md:grid-cols-2">
              <Field name="oldPassword" label="Current password" type="password" value={oldPassword} onChange={setOldPassword} required />
              <Field name="newPassword" label="New password" type="password" value={newPassword} onChange={setNewPassword} required help="At least 8 characters." />
            </div>
            <AdminButton variant="secondary" className="mt-6" onClick={() => setConfirmPassword(true)} disabled={saving || !oldPassword || !newPassword}>Change password</AdminButton>
          </Card>
        </div>
      )}
      <ConfirmDialog
        open={confirmPassword}
        title="Change your password?"
        message="All other sessions will be signed out."
        confirmLabel="Change password"
        busy={saving}
        onConfirm={() => void changePassword()}
        onCancel={() => setConfirmPassword(false)}
      />
    </>
  )
}
