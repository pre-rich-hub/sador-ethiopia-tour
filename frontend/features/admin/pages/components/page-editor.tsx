'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import {
  AdminFeedback,
  AdminLoading,
  AdminPageHeader,
  adminPanelClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from '@/features/admin/components/admin-primitives'
import { adminRequest } from '@/features/admin/lib/api'
import { getPageConfig, type AdminPageKey } from '../pages'
import { StructuredEditor } from './structured-editor'

export function PageEditor({ pageKey }: { pageKey: string }) {
  const config = getPageConfig(pageKey)

  const [value, setValue] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)

  const key = config?.key as AdminPageKey | undefined

  const load = useCallback(async () => {
    if (!key) return
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const stored = await adminRequest<unknown | null>(`/api/v1/admin/pages/${key}`)
      setValue(stored ?? getPageConfig(key)?.original)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The page could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [key])

  useEffect(() => {
    void load()
  }, [load])

  if (!config) {
    return (
      <>
        <AdminPageHeader title="Unknown page" description="This page is not editable from the admin." />
        <AdminFeedback message={`No page exists for “${pageKey}”.`} />
        <Link href="/admin/pages" className={adminSecondaryButtonClass}>
          Back to pages
        </Link>
      </>
    )
  }

  async function save() {
    if (!key) return
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const saved = await adminRequest<unknown>(`/api/v1/admin/pages/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      })
      setValue(saved)
      setSuccess('Page saved.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The page could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function reset() {
    if (!key) return
    setResetting(true)
    setError('')
    setSuccess('')
    try {
      await adminRequest(`/api/v1/admin/pages/${key}`, { method: 'DELETE' })
      setValue(getPageConfig(key)?.original)
      setSuccess('Page reset to the original text.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The page could not be reset.')
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <AdminPageHeader
        title={config.label}
        description={`Edits the copy on ${config.route}. Saved changes are validated by the server before they go live.`}
        action={
          <Link href="/admin/pages" className={adminSecondaryButtonClass}>
            Back to pages
          </Link>
        }
      />
      <AdminFeedback message={error} />
      <AdminFeedback message={success} tone="success" />
      {loading ? (
        <AdminLoading />
      ) : (
        <>
          <div className={`${adminPanelClass} mb-6`}>
            <StructuredEditor value={value} onChange={setValue} original={config.original} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={adminPrimaryButtonClass} disabled={saving} onClick={() => void save()}>
              {saving ? 'Saving…' : 'Save page'}
            </button>
            <button
              type="button"
              className={adminSecondaryButtonClass}
              disabled={resetting || saving}
              onClick={() => void reset()}
            >
              {resetting ? 'Resetting…' : 'Reset to original'}
            </button>
          </div>
        </>
      )}
    </>
  )
}
