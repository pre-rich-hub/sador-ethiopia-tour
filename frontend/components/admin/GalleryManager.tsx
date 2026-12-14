'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { GalleryImage, Tour } from '@/lib/admin/types'
import { adminImageSrc } from '@/lib/admin/format'
import { AdminButton, adminButtonClass } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { Field } from './Field'
import { ImageField } from './ImageField'
import { PageHeader } from './PageHeader'
import { useToast } from './Toast'

type Group = { tourId: number | null; label: string; images: GalleryImage[] }

export function GalleryManager() {
  const { notify } = useToast()
  const [images, setImages] = useState<GalleryImage[]>([])
  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [tourId, setTourId] = useState('')
  const [location, setLocation] = useState('')
  const [caption, setCaption] = useState('')
  const [editing, setEditing] = useState<GalleryImage | null>(null)
  const [editLocation, setEditLocation] = useState('')
  const [editCaption, setEditCaption] = useState('')
  const [pending, setPending] = useState<GalleryImage | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [gallery, tourList] = await Promise.all([
        apiFetch<GalleryImage[]>('/admin/gallery'),
        apiFetch<Tour[]>('/admin/tours'),
      ])
      setImages(gallery)
      setTours(tourList)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function upload() {
    if (!file) {
      notify('Choose an image first', 'error')
      return
    }
    setBusy(true)
    try {
      const form = new FormData()
      form.append('galleryImage', file)
      if (tourId) form.append('tourId', tourId)
      form.append('location', location)
      form.append('caption', caption)
      await apiFetch<unknown>('/admin/gallery', { method: 'POST', body: form })
      notify('Gallery image uploaded')
      setFile(null)
      setLocation('')
      setCaption('')
      await load()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function saveEdit() {
    if (!editing) return
    setBusy(true)
    try {
      await apiFetch<unknown>(`/admin/gallery/${editing.id}`, {
        method: 'PUT',
        body: { location: editLocation, caption: editCaption },
      })
      notify('Caption saved')
      setEditing(null)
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
      await apiFetch<null>(`/admin/gallery/${pending.id}`, { method: 'DELETE' })
      setImages((current) => current.filter((image) => image.id !== pending.id))
      notify('Gallery image deleted')
      setPending(null)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function move(group: Group, index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= group.images.length) return
    const ordered = [...group.images]
    ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
    setBusy(true)
    try {
      await apiFetch<null>('/admin/gallery/reorder', {
        method: 'PUT',
        body: { tourId: group.tourId, imageIds: ordered.map((image) => image.id) },
      })
      notify('Gallery order updated')
      await load()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  const groups: Group[] = [
    { tourId: null, label: 'Homepage gallery', images: images.filter((image) => image.tourId === null) },
    ...tours
      .map((tour) => ({
        tourId: tour.id,
        label: tour.name,
        images: images.filter((image) => image.tourId === tour.id),
      }))
      .filter((group) => group.images.length > 0),
  ].filter((group) => group.images.length > 0)

  return (
    <>
      <PageHeader title="Gallery" description="Upload photos, edit captions and set the display order." />
      <Card title="Upload an image" className="mb-8">
        <div className="grid gap-5 md:grid-cols-2">
          <ImageField name="galleryImage" label="Image" value={null} onChange={setFile} required />
          <Field name="tourId" label="Attach to tour" type="select" value={tourId} onChange={setTourId} options={[
            { value: '', label: 'Homepage gallery' },
            ...tours.map((tour) => ({ value: String(tour.id), label: tour.name })),
          ]} help="Leave on homepage for images not tied to a tour." />
          <Field name="location" label="Location" value={location} onChange={setLocation} placeholder="Lalibela" />
          <Field name="caption" label="Caption" value={caption} onChange={setCaption} placeholder="Morning light over the rock churches" />
        </div>
        <AdminButton className="mt-5" onClick={() => void upload()} disabled={busy}>
          <Plus className="size-4" /> {busy ? 'Uploading...' : 'Upload image'}
        </AdminButton>
      </Card>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : images.length === 0 ? (
        <EmptyState message="No gallery images yet. Upload one above." />
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <Card key={group.label} title={group.label} description={`${group.images.length} image(s)`}>
              <ul className="space-y-3">
                {group.images.map((image, index) => (
                  <li key={image.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-sand/40 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={adminImageSrc(image.imageUrl)} alt="" className="size-16 rounded-xl border border-line object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{image.caption || 'No caption'}</p>
                      <p className="text-xs text-muted">{image.location || 'No location'} · #{image.id}</p>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" disabled={busy || index === 0} onClick={() => void move(group, index, -1)} aria-label="Move up" className="rounded-full p-2 text-muted hover:bg-sand-deep disabled:opacity-30"><ArrowUp className="size-4" /></button>
                      <button type="button" disabled={busy || index === group.images.length - 1} onClick={() => void move(group, index, 1)} aria-label="Move down" className="rounded-full p-2 text-muted hover:bg-sand-deep disabled:opacity-30"><ArrowDown className="size-4" /></button>
                      <button type="button" onClick={() => { setEditing(image); setEditCaption(image.caption ?? ''); setEditLocation(image.location ?? '') }} aria-label="Edit caption" className="rounded-full p-2 text-muted hover:bg-sand-deep"><Pencil className="size-4" /></button>
                      <button type="button" onClick={() => setPending(image)} aria-label="Delete image" className="rounded-full p-2 text-muted hover:bg-clay/10 hover:text-clay"><Trash2 className="size-4" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <Card title="Edit caption" className="mt-8">
          <div className="grid gap-5 md:grid-cols-2">
            <Field name="editLocation" label="Location" value={editLocation} onChange={setEditLocation} />
            <Field name="editCaption" label="Caption" value={editCaption} onChange={setEditCaption} />
          </div>
          <div className="mt-5 flex gap-3">
            <AdminButton onClick={() => void saveEdit()} disabled={busy}>Save caption</AdminButton>
            <AdminButton variant="secondary" onClick={() => setEditing(null)}>Cancel</AdminButton>
          </div>
        </Card>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title="Delete gallery image?"
        message="The stored file will be removed too."
        busy={busy}
        onConfirm={() => void remove()}
        onCancel={() => setPending(null)}
      />
      <a href="/admin/tours" className={adminButtonClass('ghost', 'mt-6')}>Back to tours</a>
    </>
  )
}
