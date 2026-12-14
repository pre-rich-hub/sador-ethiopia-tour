'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import type { Category, Destination, Tour } from '@/lib/admin/types'
import { AdminButton } from './AdminButton'
import { ErrorState, LoadingState } from './EmptyState'
import { TourFields, emptyTourFormState, tourFields, tourFormStateFromTour, type TourFormState } from './TourFormFields'
import { TourFormImages } from './TourFormImages'
import { useToast } from './Toast'

export function TourForm({ id }: { id?: string }) {
  const router = useRouter()
  const { notify } = useToast()
  const [tour, setTour] = useState<Tour | null>(null)
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [values, setValues] = useState<TourFormState>(emptyTourFormState)
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [tourImages, setTourImages] = useState<File[]>([])
  const [ctaImage, setCtaImage] = useState<File | null>(null)
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([])

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [destinationRows, categoryRows, loadedTour] = await Promise.all([
          apiFetch<Destination[]>('/admin/destinations'),
          apiFetch<Category[]>('/admin/categories'),
          id ? apiFetch<Tour>(`/admin/tours/${id}`) : Promise.resolve(null),
        ])
        if (!active) return
        setDestinations(destinationRows)
        setCategories(categoryRows)
        if (loadedTour) {
          setTour(loadedTour)
          setValues(tourFormStateFromTour(loadedTour))
          setSelectedDestinations(loadedTour.destinations.map((item) => String(item.id)))
          setSelectedCategories(loadedTour.categories.map((item) => String(item.id)))
        }
      } catch (cause) {
        if (active) setLoadError(errorMessage(cause))
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [id])

  if (loading) return <LoadingState />
  if (loadError) return <ErrorState message={loadError} />

  function setValue(name: keyof TourFormState, value: string | boolean) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!tour && tourImages.length === 0) {
      notify('Add at least one tour image before saving.', 'error')
      return
    }
    if (selectedDestinations.length === 0) {
      notify('Choose at least one destination before saving.', 'error')
      return
    }

    setSaving(true)
    const form = new FormData()
    tourFields.forEach((field) => {
      const value = values[field.name]
      const key = field.submit ?? field.name
      form.append(key, typeof value === 'boolean' ? (value ? 'true' : 'false') : field.encode ? field.encode(value) : value)
    })
    selectedDestinations.forEach((value) => form.append('tourDestinations', value))
    selectedCategories.forEach((value) => form.append('tourCategories', value))
    tourImages.forEach((file) => form.append('tourImages', file))
    if (tour && ctaImage) form.append('ctaBandImage', ctaImage)
    removedImageIds.forEach((imageId) => form.append('deleteImages', String(imageId)))

    try {
      await apiFetch(tour ? `/admin/tours/${tour.id}` : '/admin/tours', {
        method: tour ? 'PUT' : 'POST',
        body: form,
      })
      notify(tour ? 'Tour updated' : 'Tour created')
      router.push('/admin/tours')
      router.refresh()
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={(event) => void save(event)} className="space-y-6">
      <Link href="/admin/tours" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Back to tours
      </Link>
      <TourFields
        editing={Boolean(tour)}
        values={values}
        setValue={setValue}
        destinations={destinations}
        categories={categories}
        selectedDestinations={selectedDestinations}
        setSelectedDestinations={setSelectedDestinations}
        selectedCategories={selectedCategories}
        setSelectedCategories={setSelectedCategories}
      />
      <TourFormImages
        tour={tour}
        tourImages={tourImages}
        onTourImagesChange={setTourImages}
        ctaImage={ctaImage}
        onCtaImageChange={setCtaImage}
        removedImageIds={removedImageIds}
        onRemovedImageIdsChange={setRemovedImageIds}
      />
      <div className="flex justify-end">
        <AdminButton type="submit" disabled={saving}>
          {saving ? 'Saving...' : tour ? 'Save changes' : 'Create tour'}
        </AdminButton>
      </div>
    </form>
  )
}
