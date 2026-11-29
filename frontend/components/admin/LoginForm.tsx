'use client'

import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import { LogIn } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { AdminUser } from '@/lib/admin/types'
import { AdminButton } from './AdminButton'
import { Field } from './Field'

export function LoginForm() {
  const searchParams = useSearchParams()
  const sessionExpired = searchParams.get('session') === 'expired'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('loading')
    setError('')
    try {
      await apiFetch<AdminUser>('/auth/login', { method: 'POST', body: { email, password } })
      setStatus('success')
      window.location.assign('/admin')
    } catch (cause) {
      setError(errorMessage(cause))
      setStatus('error')
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {sessionExpired && (
        <p role="status" className="rounded-xl bg-sun/20 px-4 py-3 text-sm text-ink">
          Your session expired. Sign in again.
        </p>
      )}
      <Field name="email" label="Email" type="email" value={email} required onChange={setEmail} placeholder="admin@example.com" />
      <Field name="password" label="Password" type="password" value={password} required onChange={setPassword} />
      {status === 'error' && (
        <p role="alert" className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p>
      )}
      {status === 'success' && (
        <p role="status" className="rounded-xl bg-acacia/10 px-4 py-3 text-sm text-acacia">
          Signed in. Opening the dashboard...
        </p>
      )}
      <AdminButton type="submit" className="w-full" disabled={status === 'loading' || status === 'success'}>
        <LogIn className="size-4" aria-hidden />
        {status === 'loading' ? 'Signing in...' : status === 'success' ? 'Signed in' : 'Sign in'}
      </AdminButton>
    </form>
  )
}
