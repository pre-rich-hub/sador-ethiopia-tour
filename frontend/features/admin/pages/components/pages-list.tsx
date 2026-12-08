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
import { adminPages, samePage, type AdminPageKey } from '../pages'

type PagesResponse = Partial<Record<AdminPageKey, unknown | null>>

export function PagesList() {
  const [pages, setPages] = useState<PagesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<AdminPageKey | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setPages(await adminRequest<PagesResponse>('/api/v1/admin/pages'))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Pages could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function reset(key: AdminPageKey) {
    setBusy(key)
    setError('')
    try {
      await adminRequest(`/api/v1/admin/pages/${key}`, { method: 'DELETE' })
      await load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The page could not be reset.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Pages"
        description="Edit the long-form copy behind the main content pages. Reset a page to restore the site's original text."
      />
      <AdminFeedback message={error} />
      {loading ? (
        <AdminLoading />
      ) : (
        <div className="space-y-4">
          {adminPages.map((page) => {
            const stored = pages?.[page.key] ?? null
            const customized = stored !== null && !samePage(page.key, stored)
            return (
              <div key={page.key} className={`${adminPanelClass} flex flex-wrap items-center justify-between gap-4`}>
                <div>
                  <p className="text-base font-semibold text-foreground">{page.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {page.route} ·{' '}
                    {customized ? (
                      <span className="font-medium text-accent">Customized</span>
                    ) : (
                      'Showing original text'
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/admin/pages/${page.key}`} className={adminPrimaryButtonClass}>
                    Edit
                  </Link>
                  <button
                    type="button"
                    className={adminSecondaryButtonClass}
                    disabled={!customized || busy === page.key}
                    onClick={() => void reset(page.key)}
                  >
                    {busy === page.key ? 'Resetting…' : 'Reset'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
