'use client'

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import { AdminButton } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { Field } from './Field'
import { ImageField } from './ImageField'
import { useToast } from './Toast'

const slots = [
  'home.hero', 'home.planJourney', 'about.hero', 'about.cta',
  'tours.hero', 'tours.cta', 'destinations.hero', 'destinations.cta',
  'layover.hero', 'layover.cta', 'travelGuide.hero', 'travelGuide.cta',
  'aboutEthiopia.hero', 'aboutEthiopia.cta', 'blog.hero', 'blog.cta',
  'contact.hero',
]

export function SiteSettingsImages({
  images,
  onReload,
}: {
  images: Record<string, string>
  onReload: () => Promise<void>
}) {
  return (
    <Card title="Page images" description="Uploaded images replace the site defaults. Reset returns to the original photo.">
      <div className="grid gap-6 md:grid-cols-2">
        {slots.map((slot) => (
          <SlotCard key={slot} slot={slot} current={images[slot] ?? null} onReload={onReload} />
        ))}
      </div>
    </Card>
  )
}

function SlotCard({ slot, current, onReload }: { slot: string; current: string | null; onReload: () => Promise<void> }) {
  const { notify } = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState(current ?? '')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)

  async function save() {
    setBusy(true)
    try {
      const path = `/admin/site-settings/images/${encodeURIComponent(slot)}`
      let message = `${slot} updated`
      if (file) {
        const form = new FormData()
        form.append('image', file)
        await apiFetch<unknown>(path, { method: 'PUT', body: form })
      } else if (!url.trim()) {
        await apiFetch<null>(path, { method: 'DELETE' })
        setUrl('')
        setFile(null)
        message = `${slot} reset to the original`
      } else {
        await apiFetch<unknown>(path, { method: 'PUT', body: { imageUrl: url } })
      }
      notify(message)
      await onReload()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function reset() {
    setBusy(true)
    try {
      await apiFetch<null>(`/admin/site-settings/images/${encodeURIComponent(slot)}`, { method: 'DELETE' })
      notify(`${slot} reset to the original`)
      setUrl('')
      setFile(null)
      await onReload()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
      setConfirm(false)
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-sand/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="kicker text-muted">{slot}</span>
        {current && (
          <button type="button" onClick={() => setConfirm(true)} className="inline-flex items-center gap-1 text-xs text-muted hover:text-clay">
            <RotateCcw className="size-3" /> Reset
          </button>
        )}
      </div>
      <ImageField name={slot} label="Replacement" value={current} onChange={setFile} help="Or paste an absolute https:// URL below." />
      <div className="mt-3"><Field name={`${slot}-url`} label="Image URL" type="url" value={url} onChange={setUrl} placeholder="https://..." /></div>
      <AdminButton className="mt-4" onClick={() => void save()} disabled={busy}>{busy ? 'Saving...' : 'Save image'}</AdminButton>
      <ConfirmDialog
        open={confirm}
        title={`Reset ${slot}?`}
        message="The uploaded file for this slot will be deleted."
        busy={busy}
        confirmLabel="Reset"
        onConfirm={() => void reset()}
        onCancel={() => setConfirm(false)}
      />
    </div>
  )
}
