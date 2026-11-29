'use client'

import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { SiteSettings } from '@/lib/admin/types'
import { AdminButton } from './AdminButton'
import { Card } from './Card'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { Field } from './Field'
import { PageHeader } from './PageHeader'
import { SiteSettingsImages } from './SiteSettingsImages'
import { useToast } from './Toast'

const footerFields = [
  ['about', 'About', 'textarea'], ['address', 'Address', 'text'],
  ['phone', 'Phone', 'text'], ['ukPhone', 'UK phone', 'text'],
  ['email', 'Email', 'text'], ['instagram', 'Instagram URL', 'url'],
  ['youtube', 'YouTube URL', 'url'], ['facebook', 'Facebook URL', 'url'],
  ['tiktok', 'TikTok URL', 'url'], ['tripadvisor', 'Tripadvisor URL', 'url'],
  ['safariBookings', 'SafariBookings URL', 'url'], ['getYourGuide', 'GetYourGuide URL', 'url'],
  ['newsletterTitle', 'Newsletter title', 'text'], ['newsletterText', 'Newsletter text', 'textarea'],
] as const

export function SiteSettingsManager() {
  const { notify } = useToast()
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [footer, setFooter] = useState<Record<string, string>>({})
  const [video, setVideo] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<SiteSettings>('/admin/site-settings')
      setSettings(data)
      setFooter(Object.fromEntries(footerFields.map(([key]) => [key, data.footer[key] ?? ''])))
      setVideo(Boolean(data.options?.homeHeroVideo))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function saveFooter() {
    setSaving(true)
    setSaved(false)
    try {
      await Promise.all([
        apiFetch<unknown>('/admin/site-settings/footer', { method: 'PUT', body: footer }),
        apiFetch<unknown>('/admin/site-settings/options', { method: 'PUT', body: { homeHeroVideo: video } }),
      ])
      setSaved(true)
      notify('Footer and options saved')
      await load()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Site settings" description="Replace page images and edit the global footer." />
      {loading ? <LoadingState /> : error || !settings ? <ErrorState message={error || 'Settings unavailable'} onRetry={() => void load()} /> : (
        <div className="space-y-8">
          {saved && <p role="status" className="flex items-center gap-2 text-sm text-acacia"><CheckCircle2 className="size-4" /> Settings saved</p>}
          <SiteSettingsImages images={settings.images ?? {}} onReload={load} />
          <Card title="Footer" description="Blank fields are cleared on save.">
            <div className="grid gap-5 md:grid-cols-2">
              {footerFields.map(([key, label, type]) => (
                <div key={key} className={type === 'textarea' ? 'md:col-span-2' : undefined}>
                  <Field name={key} label={label} type={type} value={footer[key] ?? ''} onChange={(value) => setFooter((current) => ({ ...current, [key]: String(value) }))} />
                </div>
              ))}
            </div>
            <div className="mt-6"><Field name="homeHeroVideo" label="Play homepage video" type="checkbox" value={video} onCheckedChange={setVideo} help="Turn off when a custom hero photo should stay visible." /></div>
            <div className="mt-6 flex gap-3">
              <AdminButton onClick={() => void saveFooter()} disabled={saving}>{saving ? 'Saving...' : 'Save footer and options'}</AdminButton>
              <AdminButton variant="secondary" onClick={() => void load()} disabled={saving}>Discard changes</AdminButton>
            </div>
            {Object.keys(settings.footer ?? {}).length === 0 && (
              <div className="mt-6"><EmptyState title="Defaults in use" message="No footer overrides are stored yet. Saving the form creates them." /></div>
            )}
          </Card>
        </div>
      )}
    </>
  )
}
